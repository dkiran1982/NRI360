import { socials } from "@/lib/site";

const icons: Record<string, React.ReactNode> = {
  YouTube: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#E00000]" fill="currentColor">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.27 5 12 5 12 5s-6.27 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.78 2 12 2 12s0 3.22.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.73 19 12 19 12 19s6.27 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.22 22 12 22 12s0-3.22-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  ),
  Facebook: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#1877F2]" fill="currentColor">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.87.25-1.45 1.5-1.45h1.6V4.46A21 21 0 0 0 14.3 4.3c-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
    </svg>
  ),
  LinkedIn: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#0A66C2]" fill="currentColor">
      <path d="M5.4 9.2h3v9.6h-3V9.2ZM6.9 4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM10.3 9.2h2.9v1.3h.04c.4-.76 1.38-1.56 2.85-1.56 3.05 0 3.61 2 3.61 4.6v5.26h-3v-4.66c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.74h-3V9.2Z" />
    </svg>
  ),
  X: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-black" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  "WhatsApp channel": (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#128C4A]" fill="currentColor">
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.65-1.2A9 9 0 1 0 12 3Zm0 1.8a7.2 7.2 0 1 1-3.7 13.4l-.27-.16-2.5.65.67-2.43-.18-.28A7.2 7.2 0 0 1 12 4.8Zm-2.6 3.4c-.15 0-.4.06-.6.3-.2.25-.8.78-.8 1.9s.82 2.2.93 2.35c.12.15 1.6 2.55 3.95 3.46 1.95.77 2.35.62 2.77.58.42-.04 1.36-.55 1.55-1.09.2-.54.2-1 .14-1.09-.06-.1-.21-.15-.45-.27-.24-.12-1.36-.67-1.57-.75-.21-.08-.36-.12-.52.12-.15.24-.6.75-.73.9-.14.16-.27.18-.5.06-.24-.12-1-.37-1.9-1.17-.7-.62-1.17-1.4-1.3-1.63-.14-.24-.02-.36.1-.48.1-.1.24-.27.36-.4.12-.15.16-.25.24-.4.08-.16.04-.3-.02-.42-.06-.12-.52-1.28-.72-1.75-.19-.45-.38-.39-.52-.4h-.45Z" />
    </svg>
  ),
};

// Social profile links; the profiles live in lib/site.ts. Used in the footer and on the contact page.
export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`} aria-label="NRI360 on social media">
      {socials.map((s) => (
        <li key={s.name}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white bg-white px-4 py-2 text-sm font-bold text-abyss shadow-[0_10px_24px_-12px_rgb(0_0_0/60%)] transition duration-300 hover:-translate-y-0.5 hover:border-saffron-soft hover:bg-[#EAF4FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-soft"
          >
            {icons[s.name]}
            {s.name}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
