import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getBlogPosts, type BlogPost } from "../services/blogService";

export default function BlogIndex() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    getBlogPosts(page).then((data) => { if (active) { setPosts(data.results); setCount(data.count); } })
      .catch(() => { if (active) setPosts([]); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);

  return <div className="public-page min-h-screen"><Navbar />
    <main className="mx-auto min-h-[65vh] max-w-7xl px-5 pb-20 pt-36 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#947341]">NduKaWa journal</p>
      <h1 className="mt-3 font-serif text-5xl text-[#18352F] sm:text-6xl">Property insights & guides</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-[#4A4A4A]">Clear, practical advice for buying, selling, investing in and enjoying property in Kenya.</p>
      {loading ? <p className="mt-12 text-[#4A4A4A]">Loading articles…</p> : posts.length === 0 ? <p className="mt-12 rounded-2xl bg-white p-8 text-[#4A4A4A]">Our first guides are on the way.</p> : <>
        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{posts.map((post) => <article key={post.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          {post.cover_image && <Link className="group block overflow-hidden" to={`/blog/${post.slug}`}><img src={post.cover_image} alt={post.cover_image_alt || post.title} loading="lazy" className="aspect-[16/10] w-full bg-[#F1EFEA] object-cover transition-transform duration-500 group-hover:scale-105" /></Link>}
          <div className="p-6"><p className="text-xs font-semibold uppercase tracking-widest text-[#947341]">{post.category_label}</p>
            <h2 className="mt-3 font-serif text-2xl leading-tight text-[#18352F]"><Link to={`/blog/${post.slug}`} className="hover:text-[#244E45]">{post.title}</Link></h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#4A4A4A]">{post.excerpt}</p>
            <p className="mt-5 text-xs text-[#666]">{post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}{post.author ? ` · ${post.author}` : ""}</p>
          </div>
        </article>)}</div>
        <div className="mt-10 flex items-center justify-between"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-full border border-[#18352F] px-5 py-2 text-sm text-[#18352F] disabled:opacity-40">Previous</button><span className="text-sm text-[#4A4A4A]">{Math.min((page - 1) * 9 + 1, count)}–{Math.min(page * 9, count)} of {count}</span><button disabled={page * 9 >= count} onClick={() => setPage((value) => value + 1)} className="rounded-full bg-[#18352F] px-5 py-2 text-sm text-white disabled:opacity-40">Next</button></div>
      </>}
    </main><Footer /></div>;
}
