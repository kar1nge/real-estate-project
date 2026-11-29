import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { requestCmsPasswordReset, resetCmsPassword } from "../services/cmsAuthService";

export default function CmsPasswordReset() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      if (token) {
        const result = await resetCmsPassword(token, password, confirmation);
        setMessage(result.detail);
        window.setTimeout(() => navigate("/manage/login", { replace: true }), 1800);
      } else {
        const result = await requestCmsPasswordReset(email);
        setMessage(result.detail);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not process the request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="cms-auth-page grid min-h-screen place-items-center bg-[#FAFAF8] px-4 py-12 text-[#232323]">
      <section className="w-full max-w-md rounded-2xl border border-[#E8E5DF] bg-white p-7 shadow-sm sm:p-9">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A572]">Website Management</p>
        <h1 className="font-serif text-3xl">{token ? "Choose a new password" : "Request a password reset"}</h1>
        <p className="mt-2 text-sm leading-6 text-[#666]">
          {token
            ? "Use a strong password with at least 10 characters. The one-time link expires after 30 minutes."
            : "An administrator must review your request before a reset link is emailed to your registered address."}
        </p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {token ? (
            <>
              <label className="block text-sm font-medium">New password
                <input required minLength={10} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-md border border-[#D8D3CA] px-3 py-2.5 outline-none focus:border-[#9B7B4B]" />
              </label>
              <label className="block text-sm font-medium">Confirm new password
                <input required minLength={10} type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-2 w-full rounded-md border border-[#D8D3CA] px-3 py-2.5 outline-none focus:border-[#9B7B4B]" />
              </label>
            </>
          ) : (
            <label className="block text-sm font-medium">Registered email address
              <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-md border border-[#D8D3CA] px-3 py-2.5 outline-none focus:border-[#9B7B4B]" />
            </label>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-md bg-[#F4F8F2] p-3 text-sm text-[#56634F]">{message}</p>}
          {!message && <button disabled={busy} className="w-full rounded-md bg-[#232323] px-4 py-3 text-sm font-medium text-white hover:bg-[#3C3C3C] disabled:opacity-60">{busy ? "Please wait…" : token ? "Set new password" : "Send reset request"}</button>}
        </form>
        <Link to="/manage/login" className="mt-6 inline-block text-sm text-[#666] underline underline-offset-4">Return to sign in</Link>
      </section>
    </main>
  );
}
