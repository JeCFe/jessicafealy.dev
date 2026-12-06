import type { z } from "zod";
import type {
  markdownBlockSchema,
  professionalProjectSchema,
  projectContentBlockSchema,
  projectImageBlockSchema,
  projectMetadataSchema,
  statusSchema,
  videoBlockSchema,
} from "../../content/schemas";

export type ProjectStatus = z.infer<typeof statusSchema>;
export type MarkdownBlock = z.infer<typeof markdownBlockSchema>;
export type ImageBlock = z.infer<typeof projectImageBlockSchema>;
export type VideoBlock = z.infer<typeof videoBlockSchema>;
export type ProjectMetadata = z.infer<typeof projectMetadataSchema>;
export type ProfessionalProjectBlock = z.infer<
  typeof projectContentBlockSchema
>;
export type ProfessionalProject = z.infer<typeof professionalProjectSchema>;
