import { API_BASE_URL } from "../../services/apiConfig";
import { getCmsCsrfToken } from "./cmsAuthService";
import type { BlogPost } from "../../services/blogService";

const endpoint = `${API_BASE_URL}blog/manage/`;
export type BlogDraft = Omit<BlogPost, "id" | "category_label" | "published_at" | "created_at" | "updated_at"> & { id?: number; cover_file?: File | null };

async function request(url: string, init?: RequestInit) {
  const response = await fetch(url, { credentials: "include", ...init });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { detail?: string; [key: string]: unknown };
    const fieldError = Object.values(body).find((value) => Array.isArray(value) && value.length);
    throw new Error(body.detail || (fieldError ? String((fieldError as unknown[])[0]) : "Could not save the article."));
  }
  return response.status === 204 ? null : response.json();
}
export async function listBlogPosts(): Promise<BlogPost[]> {
  const data = await request(endpoint) as { results?: BlogPost[] } | BlogPost[];
  return Array.isArray(data) ? data : data.results ?? [];
}
export async function saveBlogPost(draft: BlogDraft): Promise<BlogPost> {
  const { id, cover_file, ...fields } = draft;
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (key === "cover_image" || value === null || value === undefined) return;
    form.append(key, String(value));
  });
  if (cover_file) form.append("cover_image", cover_file);
  const csrf = await getCmsCsrfToken();
  return request(id ? `${endpoint}${id}/` : endpoint, {
    method: id ? "PATCH" : "POST", headers: { "X-CSRFToken": csrf }, body: form,
  }) as Promise<BlogPost>;
}
export async function deleteBlogPost(id: number) {
  const csrf = await getCmsCsrfToken();
  await request(`${endpoint}${id}/`, { method: "DELETE", headers: { "X-CSRFToken": csrf } });
}
