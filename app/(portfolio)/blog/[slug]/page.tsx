import { MarkdownContent, Typography } from "@/components";
import type { BlogImageBlock } from "@/content";
import { getBlogPostBySlug, getPublishedBlogPosts } from "@/content";
import { blogData, siteData } from "@/data";
import { cn } from "@/lib";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

const imageSizeClasses: Record<NonNullable<BlogImageBlock["size"]>, string> = {
  small: "max-w-sm",
  medium: "max-w-xl",
  large: "max-w-3xl",
  full: "max-w-none",
};

const imageAlignmentClasses: Record<
  NonNullable<BlogImageBlock["alignment"]>,
  string
> = {
  left: "mr-auto",
  center: "mx-auto",
  right: "ml-auto",
};

export const dynamicParams = false;

export const generateStaticParams = () => {
  const posts = getPublishedBlogPosts();
  if (posts.length === 0) return [{ slug: "_empty" }];
  return posts.map(({ slug }) => ({ slug }));
};

export const generateMetadata = async ({
  params,
}: BlogPostPageProps): Promise<Metadata> => {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  return {
    title: `${post.title} | ${siteData.hero.name}`,
    description: post.summary,
  };
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));

const BlogPostPage = async ({ params }: BlogPostPageProps) => {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-24">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 rounded-sm font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {blogData.backLinkLabel}
      </Link>

      <article className="mt-12">
        <header>
          <Typography as="h1" className="pb-2 leading-[1.08]">
            {post.title}
          </Typography>
          <MarkdownContent content={post.summary} />
          <time
            dateTime={post.date}
            className="mt-5 block font-mono text-sm text-slate-400"
          >
            {formatDate(post.date)}
          </time>
        </header>
        {post.heroImage && (
          <figure className="mt-12">
            {/* Native sizing keeps rounded corners on the image at any aspect ratio. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.heroImage}
              alt={post.heroAlt ?? ""}
              className="block h-auto w-full rounded-3xl"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            {post.heroCaption && (
              <Typography as="figcaption" className="mt-3">
                <MarkdownContent content={post.heroCaption} variant="inline" />
              </Typography>
            )}
          </figure>
        )}
        <div className="mt-12">
          {post.content.map((block, index) => {
            if (block.type === "markdown") {
              return (
                <MarkdownContent
                  content={block.content}
                  key={`markdown-${index}`}
                />
              );
            }

            return (
              <figure
                className={cn(
                  "mt-8 w-full",
                  imageSizeClasses[block.size ?? "full"],
                  imageAlignmentClasses[block.alignment ?? "left"],
                )}
                key={`image-${index}`}
              >
                {/* Native sizing preserves uploaded image proportions on the static site. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.image}
                  alt={block.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded-2xl"
                />
                {block.caption && (
                  <Typography as="figcaption" className="mt-3">
                    {block.caption}
                  </Typography>
                )}
              </figure>
            );
          })}
        </div>
      </article>
    </div>
  );
};

export default BlogPostPage;
