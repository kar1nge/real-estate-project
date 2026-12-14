import { useEffect, useState } from "react";
import { deleteBlogPost, listBlogPosts, saveBlogPost, type BlogDraft } from "../services/blogManagementService";
import type { BlogPost } from "../../services/blogService";

const blank: BlogDraft = { title: "", slug: "", category: "buying", excerpt: "", body: "", cover_image: null, cover_image_alt: "", author: "", status: "draft", seo_title: "", seo_description: "", cover_file: null };
const categories = [["buying", "Buying"], ["selling", "Selling"], ["investing", "Property investment"], ["market", "Market insights"], ["living", "Home & living"]];
const field = "mt-1 w-full rounded-lg border border-[#D8D3CA] bg-white px-3 py-2 text-sm text-[#232323]";

export default function BlogManagement() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [draft, setDraft] = useState<BlogDraft>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function refresh() { setLoading(true); try { setPosts(await listBlogPosts()); } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load articles."); } finally { setLoading(false); } }
  useEffect(() => { void refresh(); }, []);
  function change<K extends keyof BlogDraft>(key: K, value: BlogDraft[K]) { setDraft((old) => ({ ...old, [key]: value })); }
  function edit(post: BlogPost) { setDraft({ ...post, cover_file: null }); setMessage(""); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function startNew() { setDraft({ ...blank }); setMessage(""); setError(""); }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try { const saved = await saveBlogPost(draft); startNew(); setMessage(`“${saved.title}” saved as ${saved.status}.`); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save the article."); }
    finally { setSaving(false); }
  }
  async function remove(post: BlogPost) {
    if (!window.confirm(`Delete “${post.title}” permanently?`)) return;
    try { await deleteBlogPost(post.id); if (draft.id === post.id) startNew(); setMessage("Article deleted."); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not delete the article."); }
  }
  return <main className="mx-auto max-w-7xl py-8 sm:py-10">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium uppercase tracking-widest text-[#947341]">Public content</p><h1 className="mt-2 font-serif text-4xl">Blog & insights</h1><p className="mt-2 text-sm text-[#666]">Write practical articles and choose when each one appears publicly.</p></div><button onClick={startNew} className="rounded-lg bg-[#18352F] px-4 py-2.5 text-sm font-medium text-white">New article</button></div>
    {(message || error) && <p role={error ? "alert" : "status"} className={`mt-5 rounded-lg p-3 text-sm ${error ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"}`}>{error || message}</p>}
    <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
      <form onSubmit={submit} className="order-1 space-y-4 rounded-2xl border border-[#E8E5DF] bg-white p-5 shadow-sm sm:p-7 lg:order-2">
        <h2 className="font-serif text-2xl">{draft.id ? "Edit article" : "Article details"}</h2>
        <label className="block text-sm font-medium">Title *<input required maxLength={180} className={field} value={draft.title} onChange={(e) => change("title", e.target.value)} /></label>
        <label className="block text-sm font-medium">URL name (optional)<input maxLength={200} className={field} placeholder="Created from the title" value={draft.slug} onChange={(e) => change("slug", e.target.value)} /></label>
        <label className="block text-sm font-medium">Category<select className={field} value={draft.category} onChange={(e) => change("category", e.target.value)}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="block text-sm font-medium">Short introduction *<textarea required maxLength={320} rows={3} className={field} value={draft.excerpt} onChange={(e) => change("excerpt", e.target.value)} /></label>
        <label className="block text-sm font-medium">Article *<textarea required rows={12} className={field} placeholder="Write in plain text. Leave a blank line between paragraphs." value={draft.body} onChange={(e) => change("body", e.target.value)} /></label>
        <label className="block text-sm font-medium">Cover image<input type="file" accept="image/*" className={`${field} file:mr-3 file:rounded file:border-0 file:bg-[#18352F] file:px-3 file:py-1.5 file:text-white`} onChange={(e) => change("cover_file", e.target.files?.[0] ?? null)} /></label>
        <label className="block text-sm font-medium">Image description<input className={field} value={draft.cover_image_alt} onChange={(e) => change("cover_image_alt", e.target.value)} /></label>
        <label className="block text-sm font-medium">Author name (optional)<input className={field} value={draft.author} onChange={(e) => change("author", e.target.value)} /></label>
        <fieldset className="rounded-lg border border-[#E8E5DF] p-4"><legend className="px-1 text-sm font-medium">Search preview (optional)</legend>
          <label className="mt-2 block text-sm">Search title<input maxLength={180} className={field} value={draft.seo_title} onChange={(e) => change("seo_title", e.target.value)} /></label>
          <label className="mt-3 block text-sm">Search description<textarea maxLength={320} rows={2} className={field} value={draft.seo_description} onChange={(e) => change("seo_description", e.target.value)} /></label>
        </fieldset>
        <label className="block text-sm font-medium">Visibility<select className={field} value={draft.status} onChange={(e) => change("status", e.target.value as BlogDraft["status"])}><option value="draft">Keep as draft</option><option value="published">Publish on website</option></select></label>
        <div className="flex flex-wrap gap-2"><button disabled={saving} className="rounded-lg bg-[#18352F] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60">{saving ? "Saving…" : draft.status === "published" ? "Save & publish" : "Save draft"}</button>{draft.id && <button type="button" onClick={startNew} className="rounded-lg border border-[#D8D3CA] px-4 py-2.5 text-sm">Cancel edit</button>}</div>
      </form>
      <section className="order-2 lg:order-1"><h2 className="font-serif text-2xl">Articles <span className="font-sans text-base text-[#666]">({posts.length})</span></h2>{loading ? <p className="mt-4 text-sm text-[#666]">Loading…</p> : posts.length === 0 ? <p className="mt-4 rounded-xl bg-white p-5 text-sm text-[#666]">No articles yet. Drafts stay private until published.</p> : <div className="mt-4 space-y-3">{posts.map((post) => <article key={post.id} className="rounded-xl border border-[#E8E5DF] bg-white p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wider text-[#947341]">{post.category_label} · {post.status}</p><h3 className="mt-1 font-medium">{post.title}</h3><p className="mt-1 line-clamp-2 text-sm text-[#666]">{post.excerpt}</p></div></div><div className="mt-3 flex gap-3 text-sm"><button type="button" onClick={() => edit(post)} className="font-medium text-[#244E45]">Edit</button><button type="button" onClick={() => void remove(post)} className="text-red-700">Delete</button>{post.status === "published" && <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="ml-auto text-[#244E45]">View ↗</a>}</div></article>)}</div>}</section>
    </div>
  </main>;
}
