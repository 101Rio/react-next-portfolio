
import "server-only";
import type { MicroCMSImage, MicroCMSListContent } from "microcms-js-sdk";
import { getMicroCMSClient } from "@/lib/microcms";
import { isCMSNotFound } from "@/lib/cms-errors";
import { sampleWorks } from "@/data/sample-works";
import type { Work } from "@/types/work";

type CMSWork = {
  title: string;
  description?: string;
  content?: string;
  thumbnail?: MicroCMSImage;
} & MicroCMSListContent;

// CMSのコンテンツIDと既存作品を対応させる
const projectKeys: Record<string, string> = {
  "s0bslonr6t3": "react-pokemon-zukan",
  "o4jnjmmv5t": "about-me-site",
};

function toWork(item: CMSWork): Work {
  const projectKey = projectKeys[item.id];

  const local = sampleWorks.find(
    (work) => work.slug === projectKey
  );

  const image = item.thumbnail;

  const thumbnail = image && image.width && image.height
    ? {
        url: image.url,
        width: image.width,
        height: image.height,
      }
    : undefined;

  return {
    id: item.id,
    slug: item.id,
    projectKey: local?.slug,
    title: item.title,
    description: item.description ?? "",
    content: item.content ?? "",
    thumbnail,
    siteUrl: local?.siteUrl,
    category: local?.category,
    technologies: local?.technologies,
    imageAlt: item.title,
  };
}

export async function getWorks(): Promise<Work[]> {
  const client = getMicroCMSClient();

  const response = await client.getList<CMSWork>({
    endpoint: "works",
    queries: {
      limit: 100,
      orders: "-publishedAt",
    },
    customRequestInit: { cache: "no-store" },
  });

  return response.contents.map(toWork);
}

export async function getWorkBySlug(
  slug: string
): Promise<Work | undefined> {
  const client = getMicroCMSClient();

  try {
    const item = await client.getListDetail<CMSWork>({
      endpoint: "works",
      contentId: encodeURIComponent(slug),
      customRequestInit: { cache: "no-store" },
    });

    return toWork(item);
  } catch (error) {
    if (!isCMSNotFound(error)) throw error;

    await client.getList<CMSWork>({
      endpoint: "works",
      queries: { limit: 0 },
      customRequestInit: { cache: "no-store" },
    });

    return undefined;
  }
}
