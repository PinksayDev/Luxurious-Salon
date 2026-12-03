import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, JsonLd, PageHero, ServiceCards } from "@/components/seo/Seo";
import { SALON } from "@/lib/salon";
import { BLOG_POSTS, getBlogPost } from "@/lib/seo/blog";
import { getSeoService } from "@/lib/seo/services";
import { blogPostJsonLd } from "@/lib/seo/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  return {
    title: { absolute: `${post.title} | ${SALON.name}` },
    description: post.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: post.title,
      description: post.description,
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      images: [{ url: post.image.src, alt: post.image.alt }],
    },
  };
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const services = post.services.map(getSeoService).filter((item) => item !== undefined);
  const more = BLOG_POSTS.filter((other) => other.slug !== post.slug).slice(0, 4);

  return (
    <main id="main">
      <JsonLd data={blogPostJsonLd(post)} />
      <PageHero
        eyebrow={post.category}
        title={post.title}
        crumbs={[
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      >
        <p className="service-meta">
          By the {SALON.name} team · <time dateTime={post.published}>{dateFormat.format(new Date(post.published))}</time> · {post.readMinutes} min read
        </p>
      </PageHero>

      <article className="section seo-section">
        <div className="container narrow prose">
          <figure className="seo-photo seo-photo-wide">
            <Image {...post.image} sizes="(max-width: 860px) 100vw, 820px" preload />
          </figure>
          <p className="page-lead">{post.intro}</p>
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="seo-h2">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list && (
                <ul className="tick-list">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <p className="muted">
            Have a question about your hair or skin? Call <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a> or{" "}
            <a href={SALON.whatsappHref} target="_blank" rel="noopener noreferrer">
              message us on WhatsApp
            </a>
            .
          </p>
        </div>
      </article>

      <section className="section seo-section seo-tint">
        <div className="container">
          <h2 className="seo-h2">Services mentioned in this guide</h2>
          <ServiceCards services={services} />
          <h2 className="seo-h2 seo-h2-spaced">More from the blog</h2>
          <ul className="link-list">
            {more.map((other) => (
              <li key={other.slug}>
                <Link href={`/blog/${other.slug}`}>{other.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
