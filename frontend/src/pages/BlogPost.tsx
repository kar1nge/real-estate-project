import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getBlogPost, type BlogPost as BlogPostType } from "../services/blogService";

export default function BlogPost() {
  const { slug = "" } = useParams();
  const [post, setPost] = useState<BlogPostType | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setPost(null);
    setError(false);
    getBlogPost(slug).then((item) => { if (active) setPost(item); }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [slug]);
  useEffect(() => {
    if (!post) return;
    const title = post.seo_title || `${post.title} | NduKaWa Properties`;
    const description = post.seo_description || post.excerpt;
    document.title = title;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = `${window.location.origin}/blog/${post.slug}/`;
  }, [post]);
  return <div className="public-page min-h-screen"><Navbar /><main className="mx-auto min-h-[65vh] max-w-4xl px-5 pb-20 pt-36 sm:px-8">
    <Link to="/blog" className="text-sm font-medium text-[#244E45]">← All insights</Link>
    {error ? <p className="mt-10">This article could not be found.</p> : !post ? <p className="mt-10">Loading article…</p> : <article className="mt-7">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#947341]">{post.category_label}</p><h1 className="mt-3 font-serif text-4xl leading-tight text-[#18352F] sm:text-6xl">{post.title}</h1>
      <p className="mt-5 text-lg leading-8 text-[#4A4A4A]">{post.excerpt}</p><p className="mt-5 text-sm text-[#666]">{post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}{post.author ? ` · ${post.author}` : ""}</p>
      {post.cover_image && <img src={post.cover_image} alt={post.cover_image_alt || post.title} className="mt-9 max-h-[34rem] w-full rounded-2xl object-cover" />}
      <div className="prose prose-lg mt-10 max-w-none text-[#303B38]">{post.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index} className="mb-6 whitespace-pre-line leading-8">{paragraph}</p>)}</div>
    </article>}
  </main><Footer /></div>;
}
