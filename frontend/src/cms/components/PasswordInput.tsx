import { useState, type InputHTMLAttributes } from "react";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export default function PasswordInput({ className = "", ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative mt-2 block">
      <input {...props} type={visible ? "text" : "password"} className={`w-full rounded-md border border-[#D8D3CA] px-3 py-2.5 pr-12 outline-none focus:border-[#9B7B4B] ${className}`} />
      <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-[#666] hover:text-[#232323] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#9B7B4B]">
        {visible ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 9 5 9 7a8.7 8.7 0 01-2.3 3.3M6.2 6.2C3.9 7.8 3 10.2 3 12c0 2 3.8 7 9 7 1.2 0 2.3-.3 3.3-.8"/></svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7z"/><circle cx="12" cy="12" r="2.5"/></svg>
        )}
      </button>
    </span>
  );
}
