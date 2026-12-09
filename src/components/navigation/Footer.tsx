import Link from "next/link";
import { site, activeSocials } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-zinc-50 pt-24 pb-12 px-6 md:px-12 border-t border-zinc-200">
      <div className="max-w-350 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-20 mb-24">
          
          {/* Big CTA */}
          <div>
            <span className="font-mono-tech mb-8 block">Have a project?</span>
            <h2 className="text-5xl md:text-7xl mb-12">Let's build <br/> something <span className="text-zinc-400">real.</span></h2>
            <Link href="/contact" className="inline-block border-b-2 border-black pb-2 font-bold uppercase tracking-widest hover:text-zinc-500 hover:border-zinc-500 transition-all">
              Start a conversation
            </Link>
          </div>
          
          {/* Info Links */}
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <span className="font-mono-tech text-zinc-400">Navigation</span>
              <Link href="/about" className="hover:underline">About Me</Link>
              <Link href="/blog" className="hover:underline">Insights</Link>
              <Link href="/what-we-do" className="hover:underline">Services</Link>
              <Link href="/contact" className="hover:underline">Contact</Link>
            </div>
            <div className="flex flex-col gap-4">
              <span className="font-mono-tech text-zinc-400">Contact</span>
              <a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a>
              {activeSocials.map((s) => (
                <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{s.name}</a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-zinc-200 flex flex-col md:flex-row justify-between gap-6 font-mono-tech text-[10px]">
          <p>© {new Date().getFullYear()} {site.name} All rights reserved.</p>
          <p>{site.location}</p>
        </div>
      </div>
    </footer>
  );
}