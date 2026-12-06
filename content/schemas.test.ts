import { describe, expect, test } from "@jest/globals";
import engineeringApproach from "../data/engineering-approach.json";
import {
  blogPostSchema,
  engineeringApproachSchema,
  professionalProjectSchema,
} from "./schemas";

describe("engineering approach validation", () => {
  test("validates the checked-in principles", () => {
    expect(
      engineeringApproachSchema.safeParse(engineeringApproach).success,
    ).toBe(true);
  });

  test.each(["ShieldCheck", "CodeXml", "ArrowDownAZ", "Axis3d"])(
    "accepts %s without a local icon mapping",
    (icon) => {
      expect(
        engineeringApproachSchema.safeParse({
          ...engineeringApproach,
          items: [{ ...engineeringApproach.items[0], icon }],
        }).success,
      ).toBe(true);
    },
  );

  test.each(["unknown", "shield-check", "", "constructor", "__proto__", null])(
    "rejects an invalid icon name (%s)",
    (icon) => {
      expect(
        engineeringApproachSchema.safeParse({
          ...engineeringApproach,
          items: [{ ...engineeringApproach.items[0], icon }],
        }).success,
      ).toBe(false);
    },
  );
});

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

describe("professional project validation", () => {
  test.each([undefined, null])(
    "defaults missing or null settings (%s)",
    (value) => {
      expect(
        professionalProjectSchema.parse({
          ...project,
          status: value,
          order: value,
          content: value,
          showInCarousel: value,
          hasWriteUp: value,
          showTableOfContents: value,
        }),
      ).toMatchObject({
        status: "draft",
        order: 0,
        content: [],
        showInCarousel: false,
        hasWriteUp: false,
        showTableOfContents: false,
      });
    },
  );

  test("normalises optional text and empty metadata", () => {
    expect(
      professionalProjectSchema.parse({
        ...project,
        pageSummary: "  Summary  ",
        image: "  ",
        metadata: { role: " ", scope: null },
      }),
    ).toMatchObject({ pageSummary: "Summary", image: null, metadata: null });
    expect(
      professionalProjectSchema.parse({
        ...project,
        metadata: { role: " Lead " },
      }).metadata,
    ).toMatchObject({ role: "Lead" });
  });

  test("accepts Markdown, images and videos with their required fields", () => {
    const content = [
      { type: "markdown", content: "A paragraph." },
      {
        type: "image",
        image: "/images/example.webp",
        alt: "Example",
        caption: "An image.",
      },
      {
        type: "video",
        video: "/videos/example.mp4",
        caption: "A demonstration.",
      },
    ];
    expect(
      professionalProjectSchema.parse({ ...project, content }).content,
    ).toHaveLength(3);
  });

  test.each([
    ["blank title", { title: " " }],
    ["missing summary", { carouselSummary: undefined }],
    ["invalid slug", { slug: "Not a slug" }],
    ["unknown status", { status: "archived" }],
    ["non-finite order", { order: Infinity }],
    ["string order", { order: "10" }],
    ["string flag", { showInCarousel: "true" }],
    ["invalid metadata", { metadata: [] }],
    ["image without alt text", { image: "/images/example.webp" }],
    ["link label without a URL", { linkLabel: "Visit project", linkHref: " " }],
    ["content that is not a list", { content: {} }],
    ["blank Markdown", { content: [{ type: "markdown", content: " " }] }],
    [
      "image without a caption",
      {
        content: [
          { type: "image", image: "/images/example.webp", alt: "Example" },
        ],
      },
    ],
    [
      "video without a caption",
      { content: [{ type: "video", video: "/videos/example.mp4" }] },
    ],
    [
      "unknown block type",
      { content: [{ type: "html", content: "<p>Example</p>" }] },
    ],
  ])("rejects %s", (_description, changes) => {
    expect(
      professionalProjectSchema.safeParse({ ...project, ...changes }).success,
    ).toBe(false);
  });
});

describe("blog post validation", () => {
  test("accepts a hero and inline image without captions", () => {
    const result = blogPostSchema.parse({
      ...post,
      heroImage: "/images/hero.webp",
      heroAlt: "A descriptive alternative.",
      content: [
        { type: "image", image: "/images/example.webp", alt: "Example" },
      ],
    });
    expect(result.status).toBe("draft");
    expect(result.heroCaption).toBeNull();
    expect(result.content[0]).toMatchObject({ caption: null });
  });

  test("accepts a leap day and the existing image size and alignment controls", () => {
    expect(
      blogPostSchema.safeParse({
        ...post,
        date: "2024-02-29",
        content: [
          {
            type: "image",
            image: "/images/example.webp",
            alt: "Example",
            size: "small",
            alignment: "center",
          },
        ],
      }).success,
    ).toBe(true);
  });

  test("preserves Markdown whitespace", () => {
    const content =
      "    indented code\n\nA line with a hard break.  \nAnother line.";
    expect(
      blogPostSchema.parse({
        ...post,
        content: [{ type: "markdown", content }],
      }).content[0],
    ).toMatchObject({ content });
  });

  test.each([
    ["missing title", { title: undefined }],
    ["blank summary", { summary: " " }],
    ["invalid slug", { slug: "example_post" }],
    ["incorrect date format", { date: "06/12/2026" }],
    ["impossible date", { date: "2026-02-30" }],
    ["non-leap-year February 29", { date: "2025-02-29" }],
    ["unknown status", { status: "scheduled" }],
    ["hero without alt text", { heroImage: "/images/hero.webp", heroAlt: " " }],
    ["non-string hero caption", { heroCaption: 123 }],
    ["missing content", { content: undefined }],
    ["empty content", { content: [] }],
    ["null block", { content: [null] }],
    [
      "image without alt text",
      { content: [{ type: "image", image: "/images/example.webp" }] },
    ],
    [
      "unsupported image size",
      {
        content: [
          {
            type: "image",
            image: "/images/example.webp",
            alt: "Example",
            size: "huge",
          },
        ],
      },
    ],
    [
      "unsupported alignment",
      {
        content: [
          {
            type: "image",
            image: "/images/example.webp",
            alt: "Example",
            alignment: "middle",
          },
        ],
      },
    ],
    [
      "video block",
      {
        content: [
          { type: "video", video: "/videos/example.mp4", caption: "Example" },
        ],
      },
    ],
  ])("rejects %s", (_description, changes) => {
    expect(blogPostSchema.safeParse({ ...post, ...changes }).success).toBe(
      false,
    );
  });
});
