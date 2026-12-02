import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { DetailHeader } from "@/components/DetailHeader";
import { RichTextBody } from "@/components/RichTextBody";
import { Arrow } from "@/components/Arrow";
import { formatDate } from "@/lib/format-date";
import { getPostBySlug, getPosts } from "@/lib/posts";
import styles from "./page.module.css";
type PageProps = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  return post
    ? { title: post.title, description: post.description }
    : { title: "記事が見つかりません" };
}
export default async function DetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const posts = await getPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  // getPosts() は公開日の新しい順。「次」は一つ新しく、「前」は一つ古い記事。
  const previous = index >= 0 ? posts[index + 1] : undefined;
  const next = index > 0 ? posts[index - 1] : undefined;
  return (
    <Container className={styles.page}>
      <article>
        <DetailHeader backHref="/blog" backLabel="ALL NOTES" className={styles.header}>
          <span className="eyebrow">NOTES / LEARNING NOTE</span>
          <h1>{post.title}</h1>
          <p className={styles.description}>{post.description}</p>
          <div className={styles.meta}>
            <time dateTime={post.publishedAt}>
              {formatDate(post.publishedAt)}
            </time>
            <span>{post.isSample ? "授業用サンプル" : "BY RIO IMAI"}</span>
          </div>
        </DetailHeader>
        {post.thumbnail && !post.isSample && (
          <figure className={styles.figure}>
            <Image
              className={styles.thumbnail}
              src={post.thumbnail.url}
              alt={`${post.title}のアイキャッチ`}
              width={post.thumbnail.width}
              height={post.thumbnail.height}
              sizes="(min-width: 1667px) 1560px, (max-width: 625px) calc(100vw - 40px), 93.6vw"
              quality={90}
              priority
            />
          </figure>
        )}
        <div className={styles.articleBody}>
          <aside>
            <span className="eyebrow">
              NOTE{index >= 0 && ` / ${String(index + 1).padStart(2, "0")}`}
            </span>
            <span className={styles.readLabel}>
              制作の流れを、
              <br />
              知るために。
            </span>
          </aside>
          <div className={styles.content}>
            <RichTextBody content={post.content} />
          </div>
        </div>
      </article>
      {(previous || next) && (
        <nav className={styles.articleNav} aria-label="前後の記事">
          {previous && (
            <Link
              className={`${styles.articleLink} insetLink`}
              href={`/blog/${previous.slug}`}
              rel="prev"
            >
              <span lang="en">READ PREVIOUS</span>
              <strong>{previous.title}</strong>
              <Arrow diagonal />
            </Link>
          )}
          {next && (
            <Link
              className={`${styles.articleLink} insetLink`}
              href={`/blog/${next.slug}`}
              rel="next"
            >
              <span lang="en">READ NEXT</span>
              <strong>{next.title}</strong>
              <Arrow diagonal />
            </Link>
          )}
        </nav>
      )}
      <Link className="textLink" href="/blog">
        すべての記事へ
        <Arrow />
      </Link>
    </Container>
  );
}
