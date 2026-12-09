"use client";
import { useActionState } from "react";
import { motion } from "framer-motion";
import { sendEmail, type ContactState } from "./actions";
import { site, activeSocials, contactServices } from "@/lib/site";

const initialState: ContactState = { status: "idle" };

export default function ContactPage() {
  const [state, formAction, pending] = useActionState(sendEmail, initialState);

  return (
    <main className="min-h-screen bg-white">
      <section className="px-6 md:px-12 pt-40 pb-32">
        <div className="max-w-350 mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-24">
            
            {/* LEFT COLUMN: Info & Socials */}
            <div className="md:col-span-5 flex flex-col justify-between">
              <div>
                <motion.span 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="font-mono-tech mb-8 block text-zinc-400"
                >
                  Contact — Inquiry
                </motion.span>
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }}
                  className="text-zinc-900 leading-[0.8] mb-12 uppercase"
                >
                  Let's <br /> <span className="text-zinc-300">Connect</span>
                </motion.h1>
                
                <div className="space-y-12 mt-20">
                  {/* Email & Phone */}
                  <div>
                    <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-4">Direct</span>
                    <a href={`mailto:${site.email}`} className="text-2xl md:text-3xl font-bold hover:text-zinc-500 transition-colors">{site.email}</a>
                  </div>

                  {/* Location */}
                  <div>
                    <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-4">Location</span>
                    <p className="text-xl text-zinc-600">Milan, Italy <br /> Remote across Europe</p>
                  </div>

                  {/* Socials (only those with a real URL in src/lib/site.ts) */}
                  {activeSocials.length > 0 && (
                    <div>
                      <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-4">Social</span>
                      <div className="flex flex-wrap gap-6 text-sm font-bold uppercase tracking-widest">
                        {activeSocials.map((s) => (
                          <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-zinc-400 transition-all">{s.name}</a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: The Luxury Form */}
            <div className="md:col-span-7 pt-4">
              {state.status === "success" ? (
                <div role="status" className="border-t border-black pt-12">
                  <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-6">Message sent</span>
                  <p className="text-3xl md:text-4xl font-bold leading-tight">
                    Thank you! I&apos;ll get back to you within one business day.
                  </p>
                </div>
              ) : (
              <form action={formAction} className="space-y-12">
                {/* Honeypot for bots: hidden from users and screen readers */}
                <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4 focus-within:border-black transition-all">
                    <label htmlFor="name" className="font-mono-tech text-[9px] text-zinc-400 uppercase">Full Name</label>
                    <input id="name" name="name" type="text" required maxLength={120} autoComplete="name" placeholder="Mario Rossi" className="bg-transparent text-xl outline-none placeholder:text-zinc-200" />
                  </div>
                  <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4 focus-within:border-black transition-all">
                    <label htmlFor="email" className="font-mono-tech text-[9px] text-zinc-400 uppercase">Email Address</label>
                    <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="mario@example.com" className="bg-transparent text-xl outline-none placeholder:text-zinc-200" />
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4 focus-within:border-black transition-all">
                  <label htmlFor="service" className="font-mono-tech text-[9px] text-zinc-400 uppercase">What do you need?</label>
                  <select id="service" name="service" defaultValue={contactServices[0]} className="bg-transparent text-xl outline-none appearance-none cursor-pointer">
                    {contactServices.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2 border-b border-zinc-200 pb-4 focus-within:border-black transition-all">
                  <label htmlFor="message" className="font-mono-tech text-[9px] text-zinc-400 uppercase">Message</label>
                  <textarea id="message" name="message" rows={4} required minLength={10} maxLength={5000} placeholder="Tell me about your business and your project..." className="bg-transparent text-xl outline-none placeholder:text-zinc-200 resize-none" />
                </div>

                {state.status === "error" && (
                  <p role="alert" className="text-red-600 text-lg">{state.message}</p>
                )}

                <button type="submit" disabled={pending} className="group flex items-center gap-4 bg-black text-white px-12 py-6 uppercase font-bold tracking-[0.2em] hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-wait">
                  {pending ? "Sending..." : "Send Inquiry"}
                  <span className="group-hover:translate-x-2 transition-transform">→</span>
                </button>
              </form>
              )}
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}