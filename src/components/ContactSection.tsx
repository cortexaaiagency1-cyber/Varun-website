import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { SITE_CONTACT } from '../data/portfolio';

interface ContactSectionProps {
  prefilledIdea: string;
  onClearPrefill: () => void;
}

export function ContactSection({
  prefilledIdea,
  onClearPrefill,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  useEffect(() => {
    if (prefilledIdea) {
      setMessage(prefilledIdea);
      setSubmitted(false);
      onClearPrefill();
    }
  }, [prefilledIdea, onClearPrefill]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONTACT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONTACT.whatsappNumber);
      setCopiedWhatsApp(true);
      window.setTimeout(() => setCopiedWhatsApp(false), 2400);
    } catch {
      setCopiedWhatsApp(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please fill in your name, email address, and a short note.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const buildGmailDraftLink = () => {
    const subject = encodeURIComponent(`Project idea from ${name.trim() || 'Portfolio visitor'}`);
    const body = encodeURIComponent(
      `Hi Varun,\n\n${message.trim()}\n\n— ${name.trim()} (${email.trim()})`
    );
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      SITE_CONTACT.email
    )}&su=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative z-10 bg-transparent text-[#F4F4F1] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Closing headline & direct channels */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-sm text-[#A1A1AA]">
                <span className="font-mono-index">03</span>
                <span aria-hidden="true">·</span>
                <span>Your next idea</span>
              </div>

              <h2
                className="font-display mt-4 text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white"
                style={{ textWrap: 'balance' }}
              >
                Let’s make something{' '}
                <span className="font-editorial font-normal text-[#7AA2FF]">
                  matter.
                </span>
              </h2>

              <p className="mt-6 max-w-[44ch] text-base leading-[1.68] text-[#B4B4BC] md:text-[17px]">
                Have an automation in mind or need an AI agent? Send a quick note or
                reach out directly on WhatsApp or Gmail.
              </p>
            </div>

            <div className="mt-12 space-y-5 border-t border-[#252528] pt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#252528] pb-5">
                <a
                  href={SITE_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open WhatsApp chat with ${SITE_CONTACT.whatsappNumber}`}
                  className="group flex min-w-0 items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] rounded-lg"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#2E2E34] bg-[#161619] transition-colors group-hover:border-[#25D366]/60 group-hover:bg-[#25D366]/10">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 fill-[#25D366]"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.31-1.95 1.39-.5.07-1.13.11-1.82-.11-.42-.13-.96-.31-1.64-.61-2.89-1.25-4.78-4.17-4.92-4.36-.14-.19-1.17-1.56-1.17-2.97 0-1.42.74-2.11 1.01-2.4.26-.29.58-.36.77-.36.19 0 .38 0 .55.01.18.01.41-.07.65.49.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-[#9E9EA6]">WhatsApp</div>
                    <div className="mt-0.5 inline-flex items-center gap-1.5 font-display text-lg font-medium text-white transition-colors group-hover:text-[#25D366] tabular-nums">
                      <span>{SITE_CONTACT.whatsappNumber}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#2E2E34] px-4 py-2 text-xs font-medium text-[#F4F4F1] transition-colors hover:bg-[#1A1A1E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
                >
                  {copiedWhatsApp ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <a
                  href={SITE_CONTACT.gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Compose email in Gmail to ${SITE_CONTACT.email}`}
                  className="group flex min-w-0 items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] rounded-lg"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#2E2E34] bg-[#161619] transition-colors group-hover:border-[#EA4335]/60 group-hover:bg-[#EA4335]/10">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M3.5 19.5H6V11.8l-3.5-2.6v8.8c0 .83.67 1.5 1.5 1.5z"
                      />
                      <path
                        fill="#34A853"
                        d="M18 19.5h2.5c.83 0 1.5-.67 1.5-1.5V9.2l-4 3v7.3z"
                      />
                      <path
                        fill="#FBBC04"
                        d="M18 6.8v5.4l4-3V6.9c0-1.48-1.69-2.33-2.88-1.44L18 6.8z"
                      />
                      <path
                        fill="#EA4335"
                        d="M6 11.8V6.8l6 4.5 6-4.5v5l-6 4.5-6-4.5z"
                      />
                      <path
                        fill="#C5221F"
                        d="M2.5 6.9v2.3l3.5 2.6V6.8L4.88 5.46C3.69 4.57 2 5.42 2 6.9z"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-[#9E9EA6]">Gmail</div>
                    <div className="mt-0.5 inline-flex items-center gap-1.5 font-display text-lg font-medium text-white transition-colors group-hover:text-[#7AA2FF] break-all">
                      <span>{SITE_CONTACT.email}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#2E2E34] px-4 py-2 text-xs font-medium text-[#F4F4F1] transition-colors hover:bg-[#1A1A1E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right column: Clean editorial message composer */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/12 bg-[rgba(10,12,18,0.84)] p-6 md:p-8 lg:p-10">
              {submitted ? (
                <div className="animate-rise py-6">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1E40FF] text-white">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-6 text-2xl font-semibold tracking-tight text-white">
                    Your note is ready to send.
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.65] text-[#B4B4BC]">
                    Click below to open Gmail with your message pre-filled directly to{' '}
                    <span className="text-white">{SITE_CONTACT.email}</span>.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href={buildGmailDraftLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#F4F4F1] px-6 py-3 text-sm font-medium text-[#0B0B0C] transition-colors hover:bg-[#1E40FF] hover:text-white whitespace-nowrap"
                    >
                      Open in Gmail
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-[#A8A8B0] hover:text-white transition-colors"
                    >
                      Write another note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
                      Let’s connect
                    </h3>
                    <p className="mt-1.5 text-sm text-[#A8A8B0]">
                      Share a quick outline and open it directly in Gmail.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#C8C8CE]"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      autoComplete="name"
                      className="mt-2 w-full rounded-xl border border-[#2C2C32] bg-[#0B0B0C] px-4 py-3 text-[15px] text-white placeholder-[#6A6A72] transition-colors focus:border-[#5E81FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#C8C8CE]"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      autoComplete="email"
                      className="mt-2 w-full rounded-xl border border-[#2C2C32] bg-[#0B0B0C] px-4 py-3 text-[15px] text-white placeholder-[#6A6A72] transition-colors focus:border-[#5E81FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#C8C8CE]"
                    >
                      A little about your idea
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me about the task, workflow, or concept you’d like to build..."
                      className="mt-2 w-full resize-y rounded-xl border border-[#2C2C32] bg-[#0B0B0C] px-4 py-3 text-[15px] leading-[1.6] text-white placeholder-[#6A6A72] transition-colors focus:border-[#5E81FF] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-sm text-[#FF8A8A]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F4F4F1] px-6 py-3 text-sm font-medium text-[#0B0B0C] transition-colors duration-200 hover:bg-[#1E40FF] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
                  >
                    Prepare message for Gmail
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
