import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import { blogPostSchema, professionalProjectSchema } from "./schemas";

export { engineeringApproachSchema } from "./schemas";
export type { EngineeringApproach } from "./schemas";

const projectDirectory = path.join(
  process.cwd(),
  "data",
  "professional-projects",
);
const blogDirectory = path.join(process.cwd(), "data", "blog");

const readContent = <T extends { slug: string }>(
  directory: string,
  filename: string,
  schema: z.ZodType<T>,
): T => {
  let value: unknown;
  try {
    value = JSON.parse(fs.readFileSync(path.join(directory, filename), "utf8"));
  } catch (error) {
    throw new Error(
      `${filename}: ${error instanceof Error ? error.message : "Unable to read JSON."}`,
    );
  }

  const result = schema.safeParse(value);
  if (!result.success) {
    const errors = result.error.issues
      .map((issue) => `${issue.path.join(".") || "content"}: ${issue.message}`)
      .join("\n");
    throw new Error(`${filename}:\n${errors}`);
  }
  if (result.data.slug !== path.basename(filename, ".json")) {
    throw new Error(`${filename}: slug must match the filename.`);
  }
  return result.data;
};

export const getProfessionalProjects = () =>
  fs
    .readdirSync(projectDirectory)
    .filter((filename) => filename.endsWith(".json"))
    .map((filename) =>
      readContent(projectDirectory, filename, professionalProjectSchema),
    )
    .sort((a, b) => b.order - a.order);

export const getCarouselProjects = () =>
  getProfessionalProjects().filter(
    ({ status, showInCarousel }) => status === "published" && showInCarousel,
  );

export const getProjectWriteUps = () =>
  getProfessionalProjects().filter(
    ({ status, hasWriteUp }) => status === "published" && hasWriteUp,
  );

export const getProjectBySlug = (slug: string) =>
  getProjectWriteUps().find((project) => project.slug === slug);

export const getBlogPosts = () =>
  fs
    .readdirSync(blogDirectory)
    .filter((filename) => filename.endsWith(".json"))
    .map((filename) => readContent(blogDirectory, filename, blogPostSchema))
    .sort((a, b) => b.date.localeCompare(a.date));

export const getPublishedBlogPosts = () =>
  getBlogPosts().filter(({ status }) => status === "published");

export const getBlogPostBySlug = (slug: string) =>
  getPublishedBlogPosts().find((post) => post.slug === slug);

export type {
  BlogImageBlock,
  BlogMarkdownBlock,
  BlogPost,
  BlogPostBlock,
} from "../data/blog/types";
export type {
  ProfessionalProject,
  ProfessionalProjectBlock,
  ProjectMetadata,
} from "../data/professional-projects/types";
