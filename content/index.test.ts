import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const project = {
  title: "Example project",
  slug: "example-project",
  carouselSummary: "A project summary.",
};

const post = {
  title: "Example post",
  slug: "example-post",
  date: "2026-12-06",
  summary: "An article summary.",
  content: [{ type: "markdown", content: "Article content." }],
};

describe("content loading", () => {
  let directory: string;
  let content: typeof import("./index");

  const write = (collection: string, filename: string, value: unknown) =>
    fs.writeFileSync(
      path.join(directory, "data", collection, filename),
      JSON.stringify(value),
    );

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-content-"));
    for (const collection of ["blog", "professional-projects"]) {
      fs.mkdirSync(path.join(directory, "data", collection), {
        recursive: true,
      });
    }
    jest.spyOn(process, "cwd").mockReturnValue(directory);
    jest.resetModules();
    content = await import("./index");
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  test("orders projects by descending order and filters each publication flag", () => {
    const projects = [
      {
        ...project,
        slug: "draft",
        status: "draft",
        order: 100,
        showInCarousel: true,
        hasWriteUp: true,
      },
      {
        ...project,
        slug: "both",
        status: "published",
        order: 10,
        showInCarousel: true,
        hasWriteUp: true,
      },
      {
        ...project,
        slug: "carousel-only",
        status: "published",
        order: 5,
        showInCarousel: true,
      },
      {
        ...project,
        slug: "write-up-only",
        status: "published",
        order: 1,
        hasWriteUp: true,
      },
      { ...project, slug: "neither", status: "published", order: 0 },
    ];
    for (const value of projects)
      write("professional-projects", `${value.slug}.json`, value);
    expect(content.getProfessionalProjects().map(({ slug }) => slug)).toEqual([
      "draft",
      "both",
      "carousel-only",
      "write-up-only",
      "neither",
    ]);
    expect(content.getCarouselProjects().map(({ slug }) => slug)).toEqual([
      "both",
      "carousel-only",
    ]);
    expect(content.getProjectWriteUps().map(({ slug }) => slug)).toEqual([
      "both",
      "write-up-only",
    ]);
    expect(content.getProjectBySlug("both")?.slug).toBe("both");
    for (const slug of ["draft", "carousel-only", "neither", "missing"]) {
      expect(content.getProjectBySlug(slug)).toBeUndefined();
    }
  });

  test("orders blog posts newest first and hides drafts from lookups", () => {
    const posts = [
      { ...post, slug: "older", date: "2026-11-01", status: "published" },
      { ...post, slug: "draft", date: "2026-12-06" },
      { ...post, slug: "newer", date: "2026-12-01", status: "published" },
    ];
    for (const value of posts) write("blog", `${value.slug}.json`, value);
    expect(content.getBlogPosts().map(({ slug }) => slug)).toEqual([
      "draft",
      "newer",
      "older",
    ]);
    expect(content.getPublishedBlogPosts().map(({ slug }) => slug)).toEqual([
      "newer",
      "older",
    ]);
    expect(content.getBlogPostBySlug("newer")?.slug).toBe("newer");
    expect(content.getBlogPostBySlug("draft")).toBeUndefined();
    expect(content.getBlogPostBySlug("missing")).toBeUndefined();
  });

  test.each(["blog", "professional-projects"])(
    "validates drafts in %s before filtering",
    (collection) => {
      write(collection, "invalid.json", {
        ...(collection === "blog" ? post : project),
        slug: "invalid",
        title: " ",
        status: "draft",
      });
      const read =
        collection === "blog"
          ? content.getPublishedBlogPosts
          : content.getCarouselProjects;
      expect(read).toThrow(/invalid\.json:[\s\S]*title: Must not be blank/);
    },
  );

  test.each(["blog", "professional-projects"])(
    "checks the slug matches its filename in %s",
    (collection) => {
      write(
        collection,
        "wrong-name.json",
        collection === "blog" ? post : project,
      );
      const read =
        collection === "blog"
          ? content.getBlogPosts
          : content.getProfessionalProjects;
      expect(read).toThrow("wrong-name.json: slug must match the filename.");
    },
  );

  test("reports the filename and nested field when image alt text is missing", () => {
    write("blog", "example-post.json", {
      ...post,
      content: [{ type: "image", image: "/images/example.webp" }],
    });
    expect(content.getBlogPosts).toThrow(
      /example-post\.json:[\s\S]*content\.0\.alt:/,
    );
  });

  test("includes the filename when JSON cannot be parsed", () => {
    fs.writeFileSync(
      path.join(directory, "data", "blog", "broken.json"),
      '{"title":',
    );
    expect(content.getBlogPosts).toThrow(/broken\.json:/);
  });

  test("ignores non-JSON files and returns empty collections safely", () => {
    fs.writeFileSync(
      path.join(directory, "data", "blog", "types.ts"),
      "Not JSON",
    );
    fs.writeFileSync(
      path.join(directory, "data", "professional-projects", "types.ts"),
      "Not JSON",
    );
    expect(content.getBlogPosts()).toEqual([]);
    expect(content.getProfessionalProjects()).toEqual([]);
    expect(content.getBlogPostBySlug("missing")).toBeUndefined();
    expect(content.getProjectBySlug("missing")).toBeUndefined();
  });
});

test("all checked-in blog posts and professional projects validate", async () => {
  jest.resetModules();
  const content = await import("./index");
  expect(content.getBlogPosts().length).toBeGreaterThan(0);
  expect(content.getProfessionalProjects().length).toBeGreaterThan(0);
});
