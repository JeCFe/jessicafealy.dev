import type { z } from "zod";
import type {
  blogContentBlockSchema,
  blogImageBlockSchema,
  blogPostSchema,
  markdownBlockSchema,
  statusSchema,
} from "../../content/schemas";

export type BlogPostStatus = z.infer<typeof statusSchema>;
export type BlogMarkdownBlock = z.infer<typeof markdownBlockSchema>;
export type BlogImageBlock = z.infer<typeof blogImageBlockSchema>;
export type BlogPostBlock = z.infer<typeof blogContentBlockSchema>;
export type BlogPost = z.infer<typeof blogPostSchema>;
