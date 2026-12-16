"use client";

import { useState, useRef, useEffect } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
};

const WELCOME: Message = {
  role: "assistant",
  content: "Hi! 👋 Welcome to Chuti World. Looking for a toy? Ask me anything.",
};

const SUGGESTIONS = [
  "Toys under ₹500",
  "Gift for a 5-year-old",
  "Show RC cars",
  "Delivery details",
];

const GAP = 14; // space between chat button and WhatsApp button

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  // Used only if the WhatsApp button cannot be found
  const [pos, setPos] = useState({ right: 24, bottom: 108, size: 58 });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Measure the WhatsApp button and sit exactly centred above it
  useEffect(() => {
    function findWhatsApp(): HTMLElement | null {
      const links = document.querySelectorAll<HTMLElement>(
        'a[href*="wa.me"], a[href*="whatsapp"], [aria-label*="whatsapp" i]',
      );
      for (const link of Array.from(links)) {
        // skip footer/contact links: we only want the floating one
        let el: HTMLElement | null = link;
        while (el && el !== document.body) {
          if (getComputedStyle(el).position === "fixed") return link;
          el = el.parentElement;
        }
      }
      return null;
    }

    function place() {
      const rect = findWhatsApp()?.getBoundingClientRect();
      if (!rect || !rect.width) return;
      const size = Math.round(Math.min(64, Math.max(48, rect.width)));
      const pageWidth = document.documentElement.clientWidth;
      setPos({
        size,
        right: Math.max(
          8,
          Math.round(pageWidth - (rect.left + rect.width / 2) - size / 2),
        ),
        bottom: Math.round(window.innerHeight - rect.top + GAP),
      });
    }

    place();
    const timers = [300, 1500].map((ms) => window.setTimeout(place, ms));
    window.addEventListener("resize", place);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", place);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [messages, loading, isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function sendMessage(input: string) {
    const text = input.trim();
    if (!text || loading || text.length > 2000) return;

    const updated: Message[] = [...messages, { role: "user", content: text }];
    setMessages(updated);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages
            .slice(1)
            .filter((m) => !m.isError)
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.details || data.error || "Unable to get a response.",
        );
      }

      setMessages([...updated, { role: "assistant", content: data.reply }]);
    } catch (error) {
      console.error("Chat request failed:", error);
      setMessages([
        ...updated,
        {
          role: "assistant",
          content: "I couldn't connect just now. Please try again in a moment.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const vars = {
    "--cw-right": `${pos.right}px`,
    "--cw-bottom": `${pos.bottom}px`,
    "--cw-size": `${pos.size}px`,
  } as React.CSSProperties;

  return (
    <div className="cw-root" style={vars}>
      <style>{css}</style>

      {isOpen && (
        <section
          className="cw-panel"
          role="dialog"
          aria-label="Chuti World Assistant"
        >
          <header className="cw-header">
            <div className="cw-avatar" aria-hidden="true">
              🤖
            </div>
            <div className="cw-heading">
              <strong>Chuti Assistant</strong>
              <span>
                <i /> Online
              </span>
            </div>
            <button
              className="cw-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <svg viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div className="cw-messages" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`cw-bubble cw-${m.role}`}>
                {m.content}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="cw-chips">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div
                className="cw-bubble cw-assistant cw-typing"
                aria-label="Assistant is typing"
              >
                <i />
                <i />
                <i />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="cw-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(message);
            }}
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about toys, prices, delivery"
              maxLength={2000}
              aria-label="Type your message"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        className={`cw-launcher ${isOpen ? "cw-open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24">
            <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" />
            <path d="M9 12h.01M13 12h.01M17 12h.01" />
          </svg>
        )}
      </button>
    </div>
  );
}

const css = `
.cw-root { font-family: var(--font-nunito), Arial, sans-serif; color: #1D3557; }
.cw-root button { cursor: pointer; border: 0; font: inherit; }
.cw-root button:focus-visible, .cw-root input:focus-visible { outline: 3px solid #FFD166; outline-offset: 2px; }
.cw-root svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

.cw-launcher {
  position: fixed; right: var(--cw-right); bottom: var(--cw-bottom);
  width: var(--cw-size); height: var(--cw-size); border-radius: 50%; z-index: 9999;
  display: grid; place-items: center; color: #fff;
  background: linear-gradient(135deg, #3A86FF, #1D3557);
  box-shadow: 0 8px 22px rgba(29,53,87,.32);
  transition: transform .2s;
}
.cw-root .cw-launcher svg { width: 48%; height: 48%; }
.cw-launcher:hover { transform: scale(1.07); }

.cw-panel {
  position: fixed; z-index: 10000;
  right: calc(var(--cw-right) + var(--cw-size) + 16px); bottom: 24px;
  width: 380px; height: min(600px, calc(100dvh - 48px));
  display: flex; flex-direction: column; overflow: hidden;
  background: #FFFDF7; border-radius: 24px;
  border: 1px solid rgba(29,53,87,.1);
  box-shadow: 0 24px 60px rgba(29,53,87,.25);
  transform-origin: bottom right; animation: cw-in .22s ease-out;
}
.cw-header { display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: #1D3557; color: #fff; }
.cw-avatar { width: 42px; height: 42px; border-radius: 14px; background: #FFD166; display: grid; place-items: center; font-size: 22px; }
.cw-heading { flex: 1; display: flex; flex-direction: column; font-size: 15px; }
.cw-heading span { font-size: 12px; opacity: .8; display: flex; align-items: center; gap: 6px; }
.cw-heading i { width: 7px; height: 7px; border-radius: 50%; background: #42DF8A; }
.cw-close { width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.12); color: #fff; display: grid; place-items: center; }

.cw-messages { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.cw-bubble { max-width: 84%; padding: 10px 14px; border-radius: 18px; font-size: 14px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.cw-assistant { align-self: flex-start; background: #fff; border: 1px solid #ECE9E0; border-bottom-left-radius: 6px; }
.cw-user { align-self: flex-end; background: #3A86FF; color: #fff; border-bottom-right-radius: 6px; }
.cw-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.cw-root .cw-chips button { padding: 8px 13px; border-radius: 99px; font-size: 13px; color: #1D3557; background: #fff; border: 1.5px solid #3A86FF55; }
.cw-root .cw-chips button:hover { background: #EAF2FF; }

.cw-typing { display: flex; gap: 5px; padding: 15px; }
.cw-typing i { width: 7px; height: 7px; border-radius: 50%; background: #3A86FF; animation: cw-dot 1s infinite; }
.cw-typing i:nth-child(2) { animation-delay: .15s; }
.cw-typing i:nth-child(3) { animation-delay: .3s; }

.cw-form { display: flex; align-items: center; gap: 8px; margin: 0 12px 12px; padding: 5px 5px 5px 16px; background: #fff; border: 1.5px solid #E0E5EC; border-radius: 99px; }
.cw-form:focus-within { border-color: #3A86FF; }
.cw-form input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: 16px; color: #1D3557; outline: none; }
.cw-root .cw-form input:focus-visible { outline: none; }
.cw-form button { width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; background: #FF5A5F; color: #fff; display: grid; place-items: center; }
.cw-root .cw-form button:disabled { opacity: .4; cursor: default; }

@media (max-width: 640px) {
  .cw-panel {
    left: 8px; right: 8px; width: auto;
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    height: min(600px, 85dvh);
  }
  .cw-launcher.cw-open { display: none; }
}

@keyframes cw-in { from { opacity: 0; transform: translateY(12px) scale(.96); } }
@keyframes cw-dot { 50% { transform: translateY(-5px); opacity: .5; } }
@media (prefers-reduced-motion: reduce) {
  .cw-panel, .cw-typing i { animation: none; }
  .cw-launcher { transition: none; }
}
`;
