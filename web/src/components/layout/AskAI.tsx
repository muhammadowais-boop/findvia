"use client";

import { useState } from "react";
import { ArrowUp, MagicStar } from "iconsax-react";
import { cn } from "@/lib/cn";
import { useClickOutside } from "@/components/ui/Dropdown";

/** Canned answers built from the same mock data the dashboard shows. */
const SUGGESTIONS = [
  { q: "Which listings need attention this week?", a: "Bernal Heights Townhouse has been unpublished for 79 days, and 2 drafts (Sea Cliff Mansion, Playa Vista Residence) are waiting for photos. SoMa Loft has 1,120 views but only 17 inquiries." },
  { q: "Who should I reply to first?", a: "9 new inquiries are waiting. Start with Brandon Hayes (cash buyer, Westlake Shore Villa, $5–5.3M) and Layla Haddad (showing request for Palm Crest Villa this weekend)." },
  { q: "How are sales tracking against target?", a: "December closed $12.5M across 23 deals — 83% of the $15M target. California drives 57% of sales value this year." },
];

/** Four-point sparkle (same shape as the reference button's star). */
function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5Z" />
    </svg>
  );
}

export function AskAI() {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<(typeof SUGGESTIONS)[number] | null>(null);
  const [q, setQ] = useState("");
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));

  return (
    <div ref={ref} className="relative ml-auto">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Ask AI agents"
        className="ai-glow group flex h-10 w-10 items-center justify-center gap-2 rounded-full text-[14px] font-semibold tracking-[-0.01em] cursor-pointer sm:w-auto sm:justify-start sm:pl-3 sm:pr-4"
      >
        {/* Twinkling sparkles (decorative) */}
        <Sparkle className="ai-glow-spark right-[18%] top-[5px] h-2 w-2 text-white/85" />
        <Sparkle className="ai-glow-spark bottom-[6px] right-[8%] h-1.5 w-1.5 text-white/75 [animation-delay:0.8s]" />
        <Sparkle className="ai-glow-spark left-[46%] top-[4px] hidden h-1.5 w-1.5 text-[#f2d27a]/80 [animation-delay:1.5s] sm:block" />
        <Sparkle className="h-[18px] w-[18px] shrink-0 text-[#e9b949] transition-transform duration-300 group-hover:rotate-12" />
        <span className="hidden sm:inline">Ask AI agents</span>
      </button>

      {open && (
        <div className="animate-pop-in fixed inset-x-3 top-[68px] z-40 rounded-[20px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[400px] border border-line bg-surface p-3 shadow-[var(--shadow-pop)]">
          <div className="flex items-center gap-2 px-2 pt-1">
            <span className="ai-edge flex h-7 w-7 items-center justify-center rounded-full">
              <MagicStar size={14} variant="Bold" color="currentColor" className="text-mustard-500" />
            </span>
            <p className="text-[14px] font-medium text-ink-strong">Findvia agents</p>
            <span className="ml-auto text-[11px] text-ink-subtle">Answers from your agency data</span>
          </div>

          {answer ? (
            <div className="mt-3 space-y-2 px-1">
              <p className="ml-auto w-fit max-w-[85%] rounded-[14px] rounded-br-[4px] bg-char-700 px-3 py-2 text-[13px] text-white">{answer.q}</p>
              <p className="max-w-[92%] rounded-[14px] rounded-bl-[4px] bg-panel px-3 py-2.5 text-[13px] leading-5 text-ink-strong">{answer.a}</p>
              <button type="button" onClick={() => setAnswer(null)} className="px-1 text-xs font-medium text-ink-muted hover:text-ink-strong cursor-pointer">
                ← Other questions
              </button>
            </div>
          ) : (
            <ul className="mt-3 space-y-1">
              {SUGGESTIONS.map((s) => (
                <li key={s.q}>
                  <button
                    type="button"
                    onClick={() => setAnswer(s)}
                    className="w-full rounded-[12px] px-3 py-2.5 text-left text-[13px] text-ink transition-colors hover:bg-mist-50 hover:text-ink-strong cursor-pointer"
                  >
                    {s.q}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              setAnswer({ q: q.trim(), a: "I can answer questions about listings, inquiries, branches and sales once Findvia agents are connected to live data. Try one of the suggested questions to see an example." });
              setQ("");
            }}
            className="mt-3 flex items-center gap-2 rounded-[14px] border border-line bg-surface py-1.5 pl-3.5 pr-1.5 focus-within:border-char-300"
          >
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about listings, leads or sales…" className="min-w-0 flex-1 bg-transparent text-[13px] text-ink-strong outline-none placeholder:text-ink-subtle" autoFocus />
            <button
              type="submit"
              aria-label="Ask"
              className={cn("flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer", q.trim() ? "bg-char-700 text-white" : "bg-mist-100 text-ink-subtle")}
            >
              <ArrowUp size={15} color="currentColor" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
