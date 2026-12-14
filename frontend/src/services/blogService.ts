import { API_BASE_URL } from "./apiConfig";

export type BlogPost = {
  id: number; title: string; slug: string; category: string; category_label: string;
  excerpt: string; body: string; cover_image: string | null; cover_image_alt: string;
  author: string; status: "draft" | "published"; published_at: string | null;
  seo_title: string; seo_description: string; created_at: string; updated_at: string;
};
export type BlogPage = { count: number; next: string | null; previous: string | null; results: BlogPost[] };
const url = `${API_BASE_URL}blog/`;

async function read<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error("Could not load blog content.");
  return response.json() as Promise<T>;
}
export async function getBlogPosts(page = 1): Promise<BlogPage> {
  return read(await fetch(`${url}?page=${page}`));
}
export async function getBlogPost(slug: string): Promise<BlogPost> {
  return read(await fetch(`${url}${encodeURIComponent(slug)}/`));
}
