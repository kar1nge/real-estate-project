import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { createInquiry } from "../services/inquiryService";
import { getProperties, getProperty } from "../services/propertyService";
import type { Property } from "../types/property";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import AnimatedImage from "../components/ui/AnimatedImage";

function Inquiry() {
  const [searchParams, setSearchParams] = useSearchParams();
  const propertySlug = searchParams.get("property");
  const [properties, setProperties] = useState<Property[]>([]);
  const [linkedProperty, setLinkedProperty] = useState<Property | null>(null);
  const [propertyNotice, setPropertyNotice] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: propertySlug ? "Property information" : "General assistance",
    message: "",
    property: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProperties() {
      try {
        const allProperties: Property[] = [];
        let page = 1;
        let hasNext = true;
        while (hasNext) {
          const response = await getProperties({ page });
          allProperties.push(...response.results);
          hasNext = Boolean(response.next);
          page += 1;
        }
        setProperties(allProperties);
      } catch (error) {
        console.error("Failed to load properties:", error);
      }
    }

    loadProperties();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLinkedProperty(null);
    setPropertyNotice("");
    if (propertySlug) {
      getProperty(propertySlug)
        .then((property) => {
          if (cancelled) return;
          setLinkedProperty(property);
          setFormData((current) => ({
            ...current,
            property: String(property.id),
          }));
        })
        .catch(() => {
          if (!cancelled) {
            setPropertyNotice("This property is no longer available. You can still send a general enquiry.");
            setFormData((current) => ({ ...current, property: "" }));
          }
        });
    }
    return () => { cancelled = true; };
  }, [propertySlug]);

  const selectedProperty = properties.find((property) => String(property.id) === formData.property)
    || (linkedProperty && String(linkedProperty.id) === formData.property ? linkedProperty : null);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    if (name === "property" && propertySlug) {
      setSearchParams({}, { replace: true });
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);
    setSuccess(false);
    setError("");

    try {
      await createInquiry({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: (selectedProperty ? `${formData.subject} — ${selectedProperty.title}` : formData.subject).slice(0, 255),
        message: formData.message.trim() || `I would like to enquire about ${selectedProperty ? `${selectedProperty.title} (${formData.subject.toLowerCase()})` : formData.subject.toLowerCase()}.`,
        property: formData.property ? Number(formData.property) : null,
      });

      setSuccess(true);
      if (propertySlug) setSearchParams({}, { replace: true });

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "General assistance",
        message: "",
        property: "",
      });
    } catch (error) {
      console.error("Failed to submit inquiry:", error);
      setError(
        axios.isAxiosError(error) && error.response?.status === 403
          ? "Your inquiry was blocked by a site permission check. Please try again shortly or contact our team by phone."
          : axios.isAxiosError(error) && error.response?.status === 400
            ? "Please check the details in the form and try again."
            : "We couldn’t send your inquiry just now. Please try again in a moment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF8] text-[#2C2C2C]">
      <Navbar />
      {/* Inquiry Hero */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pt-32 pb-16">
        <div className="mx-auto max-w-[1280px]">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-[#C5A572]">
            Get In Touch
          </p>

          <h1 className="max-w-3xl font-serif text-5xl leading-[0.95] tracking-tight text-[#232323] sm:text-6xl lg:text-7xl">
            Let&apos;s start
            <br />a conversation.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-[#4A4A4A] sm:text-lg">
            Have a question about a property or our services? Tell us what you
            need and our team will get back to you.
          </p>
        </div>
      </section>

      {/* Inquiry Form */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pb-24">
        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          {/* Intro */}
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#C5A572]">
              Send an Inquiry
            </p>

            <h2 className="mt-4 max-w-sm font-serif text-4xl leading-tight text-[#232323] sm:text-5xl">
              Tell us what you&apos;re looking for.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#4A4A4A] sm:text-base">
              Whether you have a question about a property, need more
              information, or simply want to speak with our team, we&apos;re
              here to help.
            </p>

            <div className="mt-10 space-y-6 border-t border-[#232323]/10 pt-8">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#C5A572]">
                  Response
                </p>
                <p className="mt-2 text-sm leading-6 text-[#4A4A4A]">
                  Our team will review your inquiry and get back to you
                  directly.
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#C5A572]">
                  Private & Personal
                </p>
                <p className="mt-2 text-sm leading-6 text-[#4A4A4A]">
                  Every inquiry is handled directly by our team.
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#232323]/15 pt-2"
          >
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="text-xs uppercase tracking-[0.2em] text-[#4A4A4A]"
                >
                  Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Your name"
                  className="mt-3 w-full border-b border-[#232323]/15 bg-transparent px-0 py-3 text-sm text-[#232323] outline-none transition-colors placeholder:text-[#4A4A4A]/50 focus:border-[#C5A572]"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="text-xs uppercase tracking-[0.2em] text-[#4A4A4A]"
                >
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="mt-3 w-full border-b border-[#232323]/15 bg-transparent px-0 py-3 text-sm text-[#232323] outline-none transition-colors placeholder:text-[#4A4A4A]/50 focus:border-[#C5A572]"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="text-xs uppercase tracking-[0.2em] text-[#4A4A4A]"
                >
                  Phone
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+254..."
                  className="mt-3 w-full border-b border-[#232323]/15 bg-transparent px-0 py-3 text-sm text-[#232323] outline-none transition-colors placeholder:text-[#4A4A4A]/50 focus:border-[#C5A572]"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="text-xs uppercase tracking-[0.2em] text-[#4A4A4A]"
                >
                  What can we help with?
                </label>

                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="mt-3 w-full border-b border-[#232323]/15 bg-transparent px-0 py-3 text-sm text-[#232323] outline-none transition-colors placeholder:text-[#4A4A4A]/50 focus:border-[#C5A572]"
                >
                  <option>Property information</option>
                  <option>Pricing and availability</option>
                  <option>A site visit</option>
                  <option>Buying guidance</option>
                  <option>Renting guidance</option>
                  <option>General assistance</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="property"
                  className="text-xs uppercase tracking-[0.2em] text-[#4A4A4A]"
                >
                  Property <span className="text-[#4A4A4A]/50">(Optional)</span>
                </label>

                <select
                  id="property"
                  name="property"
                  value={formData.property}
                  onChange={handleChange}
                  className="mt-3 w-full border-b border-[#232323]/15 bg-transparent px-0 py-3 text-sm text-[#232323] outline-none transition-colors focus:border-[#C5A572]"
                >
                  <option value="">No specific property</option>

                  {linkedProperty && !properties.some((property) => property.id === linkedProperty.id) && (
                    <option value={linkedProperty.id}>
                      {linkedProperty.title} — {linkedProperty.location.name}
                    </option>
                  )}

                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.title} — {property.location.name}
                    </option>
                  ))}
                </select>
                {propertyNotice && <p role="status" className="mt-3 text-sm text-[#4A4A4A]">{propertyNotice}</p>}
                {selectedProperty && (
                  <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#232323]/10 p-3">
                    {selectedProperty.images?.[0]?.image && (
                      <AnimatedImage
                        src={selectedProperty.images[0].image}
                        alt=""
                        frameClassName="h-16 w-24 shrink-0 rounded-xl"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium text-[#232323]">{selectedProperty.title}</p>
                      <p className="mt-1 text-xs text-[#4A4A4A]">{selectedProperty.location.name}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="message"
                  className="text-xs uppercase tracking-[0.2em] text-[#4A4A4A]"
                >
                  Additional notes <span className="text-[#4A4A4A]/50">(Optional)</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Add any details you’d like us to know..."
                  className="mt-3 w-full resize-none border-b border-[#232323]/15 bg-transparent px-0 py-3 text-sm text-[#232323] outline-none transition-colors placeholder:text-[#4A4A4A]/50 focus:border-[#C5A572]"
                />
              </div>
            </div>

            {success && (
              <p className="mt-6 text-sm text-green-700">
                Your inquiry has been sent successfully. We&apos;ll get back to
                you soon.
              </p>
            )}

            {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

            <div className="mt-8 flex items-center justify-between gap-6">
              <p className="max-w-sm text-xs leading-5 text-[#4A4A4A]/60">
                By submitting this inquiry, you agree to be contacted regarding
                your request.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="shrink-0 rounded-full bg-[#232323] px-7 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-[#C5A572] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Send Inquiry"}
              </button>
            </div>
          </form>
        </div>
      </section>
        <Footer />
    </main>
  );
}

export default Inquiry;

