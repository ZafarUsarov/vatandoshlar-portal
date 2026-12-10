import type { NewsContentTypeLabel } from "@/lib/news/content-types";

export type ContentType = NewsContentTypeLabel;

export type NewsItem = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  imageUrl?: string | null;
  authorName?: string | null;
  content: string[];
  category: string;
  contentType: ContentType;
  readingTime: string;
  verifiedAt: string;
  publishedAt: string | null;
  updatedAt: string;
  viewCount: number;
  sourceName: string;
  sourceUrl: string;
  sourceLanguage: string;
  location?: string;
  featured?: boolean;
};
