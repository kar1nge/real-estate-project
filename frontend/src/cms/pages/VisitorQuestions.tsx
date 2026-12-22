import { useEffect, useMemo, useState } from "react";
import { API_BASE_URL } from "../../services/apiConfig";
import { getCmsCsrfToken } from "../services/cmsAuthService";

interface Message {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  faq_category: string;
  faq_category_display: string;
  response: string | null;
  response_sent: boolean;
  publish_to_faq: boolean;
  published_faq: number | null;
  status: "new" | "in_progress" | "answered" | "closed";
  created_at: string;
}

const categories = [
  ["general", "General"], ["buying", "Buying"], ["renting", "Renting"],
  ["site_visits", "Site Visits"], ["properties", "Properties"],
  ["legal", "Legal"], ["support", "Support"],
] as const;

async function loadMessages(kind: "faq" | "inquiry"): Promise<Message[]> {
  const messages: Message[] = [];
  let page = 1;
  let next = true;
  while (next) {
    const response = await fetch(`${API_BASE_URL}inquiries/manage/?kind=${kind}&page=${page}`, { credentials: "include" });
    if (!response.ok) throw new Error(response.status === 401 || response.status === 403
      ? "Your CMS session may have expired. Sign in again to view messages."
      : "Could not load messages.");
    const data = await response.json() as { results: Message[]; next: string | null } | Message[];
    messages.push(...(Array.isArray(data) ? data : data.results));
    next = !Array.isArray(data) && Boolean(data.next);
    page += 1;
  }
  return messages;
}

export default function VisitorQuestions({ kind = "faq" }: { kind?: "faq" | "inquiry" }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [publishDrafts, setPublishDrafts] = useState<Record<number, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    loadMessages(kind).then((rows) => {
      if (cancelled) return;
      setMessages(rows);
      setDrafts(Object.fromEntries(rows.map((row) => [row.id, row.response ?? ""])));
      setPublishDrafts(Object.fromEntries(rows.map((row) => [row.id, row.publish_to_faq])));
    }).catch((reason: unknown) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : "Could not load messages.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [kind]);

  const visible = useMemo(() => messages.filter((item) =>
    (kind !== "faq" || categoryFilter === "all" || item.faq_category === categoryFilter) &&
    (statusFilter === "all" || item.status === statusFilter)
  ), [messages, kind, categoryFilter, statusFilter]);

  async function reply(item: Message) {
    const response = drafts[item.id]?.trim();
    if (!response) { setError("Write a reply before marking this answered."); return; }
    setSaving(item.id); setError(""); setNotice("");
    const publish = kind === "faq" && (publishDrafts[item.id] ?? item.publish_to_faq);
    try {
      const csrf = await getCmsCsrfToken();
      const result = await fetch(`${API_BASE_URL}inquiries/manage/${item.id}/`, {
        method: "PATCH", credentials: "include",
        headers: { "Content-Type": "application/json", "X-CSRFToken": csrf },
        body: JSON.stringify({ response, status: "answered", publish_to_faq: publish }),
      });
      const payload = await result.json().catch(() => ({})) as Message & { detail?: string };
      if (!result.ok) throw new Error(payload.detail ?? `Could not save reply (HTTP ${result.status}).`);
      setMessages((current) => current.map((row) => row.id === item.id ? payload : row));
      setNotice(payload.response_sent
        ? `Marked answered. Email sent.${payload.published_faq && payload.publish_to_faq ? " Published to public FAQs." : ""}`
        : "Answer saved. Email delivery is pending; you can retry.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save reply."); }
    finally { setSaving(null); }
  }

  return <main className="min-h-screen px-4 py-10 text-[#232323] sm:px-6"><div className="mx-auto max-w-5xl">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A572]">Website messages</p>
    <h1 className="mt-2 font-serif text-4xl">{kind === "faq" ? "Visitor Questions" : "Inquiries"}</h1>
    <p className="mt-2 text-sm leading-6 text-[#555]">Open a message to reply. Status and publication details appear on each card.</p>
    {error && <p role="alert" className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="mt-5 rounded-md bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
    <div className="mt-7 flex flex-wrap gap-4">
      {kind === "faq" && <label className="text-sm">Category
        <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="ml-2 rounded-md border border-[#D8D3CA] bg-white px-3 py-2">
          <option value="all">All categories</option>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>}
      <label className="text-sm">Status
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="ml-2 rounded-md border border-[#D8D3CA] bg-white px-3 py-2">
          <option value="all">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="answered">Answered</option><option value="closed">Closed</option>
        </select>
      </label>
    </div>
    {loading ? <p className="mt-8 text-sm">Loading messages…</p> : visible.length ? <div className="mt-5 space-y-3">
      {visible.map((item) => <details key={item.id} className="rounded-xl border border-[#E8E5DF] bg-white">
        <summary className="cursor-pointer px-5 py-4">
          <span className="text-xs text-[#666]">{new Date(item.created_at).toLocaleString()}{kind === "faq" ? ` · ${item.faq_category_display}` : ""}</span>
          <span className="mt-2 block break-words font-serif text-xl">{kind === "faq" ? item.message : item.subject}</span>
          <span className="mt-2 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[#F4F1EB] px-3 py-1 capitalize">{item.status.replace("_", " ")}</span>
            {kind === "faq" && <span className="rounded-full bg-[#F4F1EB] px-3 py-1">{item.published_faq && item.publish_to_faq ? "Published" : "Unpublished"}</span>}
            {item.response_sent && <span className="rounded-full bg-green-50 px-3 py-1 text-green-800">Email sent</span>}
          </span>
        </summary>
        <div className="border-t border-[#E8E5DF] px-5 py-5">
          <p className="text-sm text-[#555]">{item.name} · {item.email} · {item.phone}</p>
          {kind === "inquiry" && <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{item.message}</p>}
          <label className="mt-5 block text-sm font-medium">Reply
            <textarea rows={4} value={drafts[item.id] ?? ""} onChange={(event) => setDrafts((current) => ({ ...current, [item.id]: event.target.value }))}
              className="mt-2 w-full rounded-md border border-[#D8D3CA] px-3 py-3 text-sm font-normal" placeholder="Write a reply…" />
          </label>
          {kind === "faq" && <label className="mt-4 flex items-center gap-3 text-sm">
            <input type="checkbox" checked={publishDrafts[item.id] ?? item.publish_to_faq} onChange={(event) => setPublishDrafts((current) => ({ ...current, [item.id]: event.target.checked }))} />
            Publish on public FAQs
          </label>}
          <button type="button" disabled={saving === item.id} onClick={() => void reply(item)}
            className="mt-4 rounded-md bg-[#232323] px-5 py-2.5 text-sm text-white disabled:opacity-50">
            {saving === item.id ? "Saving…" : item.status === "answered" && !item.response_sent ? "Save and retry email" : "Save answer"}
          </button>
        </div>
      </details>)}
    </div> : <p className="mt-8 rounded-xl border border-dashed border-[#D8D3CA] p-8 text-sm text-[#666]">No messages match these filters.</p>}
  </div></main>;
}
