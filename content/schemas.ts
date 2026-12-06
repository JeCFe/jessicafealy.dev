import { icons } from "lucide-react";
import { z } from "zod";

const requiredText = z
  .string()
  .refine((text) => text.trim().length > 0, "Must not be blank.");

export const engineeringApproachSchema = z.object({
  heading: requiredText,
  items: z
    .array(
      z.object({
        heading: requiredText,
        body: requiredText,
        icon: z.custom<keyof typeof icons>(
          (name) => typeof name === "string" && Object.hasOwn(icons, name),
          "Use a Lucide React icon name, such as Layers or ShieldCheck.",
        ),
      }),
    )
    .min(1, "Add at least one principle."),
});

export type EngineeringApproach = z.infer<typeof engineeringApproachSchema>;

const optionalText = z
  .string()
  .trim()
  .nullish()
  .transform((text) => text || null);

const slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase words separated by hyphens.",
  );

export const statusSchema = z
  .enum(["draft", "published"])
  .nullish()
  .transform((status) => status ?? "draft");

const optionalFlag = z
  .boolean()
  .nullish()
  .transform((flag) => flag ?? false);

export const markdownBlockSchema = z.object({
  type: z.literal("markdown"),
  content: requiredText,
});

export const projectImageBlockSchema = z.object({
  type: z.literal("image"),
  image: requiredText,
  alt: requiredText,
  caption: requiredText,
});

export const videoBlockSchema = z.object({
  type: z.literal("video"),
  video: requiredText,
  poster: optionalText,
  caption: requiredText,
});

export const projectContentBlockSchema = z.discriminatedUnion("type", [
  markdownBlockSchema,
  projectImageBlockSchema,
  videoBlockSchema,
]);

export const projectMetadataSchema = z.object({
  role: optionalText,
  scope: optionalText,
  techStack: optionalText,
});

export const professionalProjectSchema = z
  .object({
    title: requiredText,
    slug,
    carouselSummary: requiredText,
    image: optionalText,
    imageAlt: optionalText,
    status: statusSchema,
    showInCarousel: optionalFlag,
    order: z
      .number()
      .nullish()
      .transform((order) => order ?? 0),
    hasWriteUp: optionalFlag,
    showTableOfContents: optionalFlag,
    metadata: projectMetadataSchema
      .nullish()
      .transform((metadata) =>
        metadata && Object.values(metadata).some(Boolean) ? metadata : null,
      ),
    pageSummary: optionalText,
    linkLabel: optionalText,
    linkHref: optionalText,
    content: z
      .array(projectContentBlockSchema)
      .nullish()
      .transform((content) => content ?? []),
  })
  .refine((project) => !project.image || project.imageAlt, {
    path: ["imageAlt"],
    message: "Alt text is required when an image is set.",
  })
  .refine((project) => !project.linkLabel || project.linkHref, {
    path: ["linkHref"],
    message: "A URL is required when a link label is set.",
  });

export const blogImageBlockSchema = z.object({
  type: z.literal("image"),
  image: requiredText,
  alt: requiredText,
  caption: optionalText,
  size: z.enum(["small", "medium", "large", "full"]).nullish(),
  alignment: z.enum(["left", "center", "right"]).nullish(),
});

export const blogContentBlockSchema = z.discriminatedUnion("type", [
  markdownBlockSchema,
  blogImageBlockSchema,
]);

export const blogPostSchema = z
  .object({
    title: requiredText,
    slug,
    date: z.iso.date({
      error: "Use a valid calendar date in YYYY-MM-DD format.",
    }),
    summary: requiredText,
    heroImage: optionalText,
    heroAlt: optionalText,
    heroCaption: optionalText,
    status: statusSchema,
    content: z
      .array(blogContentBlockSchema)
      .min(1, "Add at least one content block."),
  })
  .refine((post) => !post.heroImage || post.heroAlt, {
    path: ["heroAlt"],
    message: "Alt text is required when a hero image is set.",
  });
