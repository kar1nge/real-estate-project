import { useEffect, useMemo, useState, type FormEvent } from "react";
import axios from "axios";
import { getFAQs } from "../services/faqService";
import { API_BASE_URL } from "../services/apiConfig";
import type { FAQ } from "../types/faq";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

const FAQ_CATEGORIES = [
  ["general", "General"], ["buying", "Buying"], ["renting", "Renting"],
  ["site_visits", "Site Visits"], ["properties", "Properties"],
  ["legal", "Legal"], ["support", "Support"],
] as const;

function FAQs() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [questionForm, setQuestionForm] = useState({ name: "", email: "", phone: "", category: "general", question: "" });
  const [questionSending, setQuestionSending] = useState(false);
  const [questionSent, setQuestionSent] = useState(false);
  const [questionError, setQuestionError] = useState("");

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuestionSending(true);
    setQuestionSent(false);
    setQuestionError("");
    try {
      await axios.post(`${API_BASE_URL}inquiries/create/`, {
        name: questionForm.name,
        email: questionForm.email,
        phone: questionForm.phone,
        subject: "FAQ question: " + questionForm.question.slice(0, 210),
        message: questionForm.question,
        faq_category: questionForm.category,
        property: null,
      });
      setQuestionSent(true);
      setQuestionForm({ name: "", email: "", phone: "", category: "general", question: "" });
    } catch (error) {
      console.error("Failed to submit FAQ question:", error);
      setQuestionError(axios.isAxiosError(error) && error.response?.status === 403
        ? "We couldn’t accept your question just now. Please try again shortly."
        : "Your question couldn’t be sent. Please try again.");
    } finally { setQuestionSending(false); }
  }

  useEffect(() => {
    async function loadFAQs() {
      try {
        const data = await getFAQs();
        setFaqs(data);
      } catch (error) {
        console.error("Failed to load FAQs:", error);
        setHasError(true);
      } finally {
        setLoading(false);
      }
    }

    loadFAQs();
  }, []);

  const categories = [
    "All",
    "General",
    "Buying",
    "Renting",
    "Site Visits",
    "Properties",
    "Legal",
    "Support",
  ];

  const filteredFAQs = useMemo(() => {
    const filtered = faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All" || faq.category_display === activeCategory;

      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        faq.question.toLowerCase().includes(search) ||
        faq.answer.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (a.is_featured !== b.is_featured) {
        return a.is_featured ? -1 : 1;
      }

      return a.display_order - b.display_order;
    });
  }, [faqs, activeCategory, searchTerm]);

  return (
    <main className="min-h-screen bg-[#FAFAF8] text-[#2C2C2C]">
      <Navbar />
      {/* FAQ Hero */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pt-32 pb-16">
        <div className="mx-auto grid max-w-[1280px] items-end gap-12 lg:grid-cols-[1.5fr_0.8fr] lg:gap-20">
          <div>
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-[#C5A572]">
              Frequently Asked Questions
            </p>

            <h1 className="max-w-3xl font-serif text-5xl leading-[0.95] tracking-tight text-[#232323] sm:text-6xl lg:text-7xl">
              Answers,
              <br />
              made simple.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-[#4A4A4A] sm:text-lg">
              Find clear answers to common questions about our properties,
              services, buying process, site visits, and more.
            </p>
          </div>

          <div className="border-l border-[#232323]/10 pl-8 pb-2 lg:pl-10">
            <p className="font-serif text-6xl leading-none text-[#232323] sm:text-7xl">
              {faqs.length.toString().padStart(2, "0")}
            </p>

            <p className="mt-4 max-w-xs text-sm leading-6 text-[#4A4A4A]">
              Frequently asked questions covering our properties, services, and
              client experience.
            </p>

            <div className="mt-6 h-px w-16 bg-[#C5A572]" />
          </div>
        </div>
      </section>

      {/* FAQ Search */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pb-12">
        <div className="mx-auto max-w-[1280px]">
          <div className="relative max-w-3xl">
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search your question..."
              className="w-full border-b border-[#232323]/20 bg-transparent px-0 py-4 pr-12 text-base text-[#232323] outline-none transition-colors placeholder:text-[#4A4A4A]/60 focus:border-[#C5A572]"
            />

            <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-sm text-[#4A4A4A]/60">
              ⌕
            </span>
          </div>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pb-14">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-5 py-2.5 text-sm transition-all duration-300 ${
                  activeCategory === category
                    ? "border-[#232323] bg-[#232323] text-white"
                    : "border-[#232323]/15 text-[#4A4A4A] hover:border-[#C5A572] hover:text-[#232323]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ List */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pb-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-10 lg:grid-cols-[0.65fr_1.35fr] lg:gap-20">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#C5A572]">
                Find Your Answer
              </p>

              <h2 className="mt-4 max-w-sm font-serif text-4xl leading-tight text-[#232323] sm:text-5xl">
                Everything you need to know.
              </h2>
            </div>

            <div className="border-t border-[#232323]/15">
              {loading ? (
                <div className="py-8 text-sm text-[#4A4A4A]">
                  Loading questions...
                </div>
              ) : hasError ? (
                <div role="alert" className="py-10 text-sm leading-7 text-[#4A4A4A]">
                  <p>We couldn’t load the questions just now.</p>
                  <button type="button" onClick={() => window.location.reload()} className="mt-3 underline underline-offset-4">Try again</button>
                </div>
              ) : filteredFAQs.length > 0 ? (
                filteredFAQs.map((faq) => (
                  <details
                    key={faq.id}
                    className="group border-b border-[#232323]/15"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left">
                      <span className="font-serif text-xl text-[#232323] sm:text-2xl">
                        {faq.question}
                      </span>

                      <span className="shrink-0 text-2xl font-light text-[#C5A572] transition-transform duration-300 group-open:rotate-45">
                        +
                      </span>
                    </summary>

                    <p className="max-w-2xl pb-6 pr-10 text-sm leading-7 text-[#4A4A4A] sm:text-base">
                      {faq.answer}
                    </p>
                  </details>
                ))
              ) : (
                <div className="py-10 text-sm leading-7 text-[#4A4A4A]">
                  No questions match your search. Try another question or
                  category.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ CTA */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pb-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="rounded-[2rem] bg-[#18352F] px-6 py-14 text-center sm:px-10 sm:py-16">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#C5A572]">
              Still Have a Question?
            </p>

            <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl leading-tight text-white sm:text-5xl">
              We are here to help.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              If you cannot find the answer you are looking for, send us a
              message and our team will be happy to assist.
            </p>

            {questionSent ? <p role="status" className="mx-auto mt-8 max-w-xl rounded-lg bg-white/10 p-4 text-sm text-white">Your question has been sent. Our team will reply to your email.</p> : <form onSubmit={submitQuestion} className="mx-auto mt-8 grid max-w-2xl gap-3 text-left sm:grid-cols-2">
              <label className="text-xs text-white/75">Your name<input required maxLength={255} value={questionForm.name} onChange={e=>setQuestionForm({...questionForm,name:e.target.value})} className="mt-1 w-full rounded-md border border-white/30 bg-white/10 px-3 py-3 text-sm text-white placeholder:text-white/50" /></label>
              <label className="text-xs text-white/75">Email for our reply<input required type="email" value={questionForm.email} onChange={e=>setQuestionForm({...questionForm,email:e.target.value})} className="mt-1 w-full rounded-md border border-white/30 bg-white/10 px-3 py-3 text-sm text-white placeholder:text-white/50" /></label>
              <label className="text-xs text-white/75">Phone<input required value={questionForm.phone} onChange={e=>setQuestionForm({...questionForm,phone:e.target.value})} className="mt-1 w-full rounded-md border border-white/30 bg-white/10 px-3 py-3 text-sm text-white placeholder:text-white/50" /></label>
              <label className="text-xs text-white/75">Question category<select required value={questionForm.category} onChange={e=>setQuestionForm({...questionForm,category:e.target.value})} className="mt-1 w-full rounded-md border border-white/30 bg-[#383838] px-3 py-3 text-sm text-white">{FAQ_CATEGORIES.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
              <label className="text-xs text-white/75 sm:col-span-2">Your question<textarea required maxLength={500} rows={3} value={questionForm.question} onChange={e=>setQuestionForm({...questionForm,question:e.target.value})} className="mt-1 w-full rounded-md border border-white/30 bg-white/10 px-3 py-3 text-sm text-white placeholder:text-white/50" /></label>
              {questionError && <p role="alert" className="text-sm text-red-200 sm:col-span-2">{questionError}</p>}
              <button disabled={questionSending} className="justify-self-start rounded-full border border-white px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-white hover:text-[#232323] disabled:opacity-60">{questionSending ? "Sending…" : "Send your question"}</button>
            </form>}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

export default FAQs;
