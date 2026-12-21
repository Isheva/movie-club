import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Star } from "./Decor";

export function SectionHead({
  eyebrow,
  title,
  href,
  linkLabel = "See all",
  children,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="script -mb-1 text-[22px] leading-none sm:text-[26px]">{eyebrow}</div>}
        <h2 className="h-display flex items-center gap-3 text-[27px] leading-tight sm:text-[34px]">
          {title}
          <Star className="hidden h-4 w-4 shrink-0 animate-twinkle text-gold-400 sm:block" />
        </h2>
        <div className="mt-2 h-px w-24 bg-gradient-to-r from-gold-400/80 to-transparent" />
      </div>
      {children}
      {href && (
        <Link
          href={href}
          className="group flex shrink-0 items-center gap-1 rounded-full border border-gold-400/25 bg-ink/30 px-3.5 py-1.5 text-[13px] text-gold-200 transition hover:border-gold-400/60 hover:bg-gold-400/10"
        >
          {linkLabel}
          <ChevronRight size={16} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="container-x relative pb-6 pt-10 sm:pt-14">
      <div className="script mb-1 text-[26px] leading-none sm:text-[32px]">{eyebrow}</div>
      <h1 className="h-display max-w-3xl text-[40px] leading-[1.02] drop-shadow-[0_4px_24px_rgba(226,192,122,.15)] sm:text-[60px]">{title}</h1>
      <div className="flourish mt-4 max-w-xs text-xs">
        <Star className="h-3 w-3" />
      </div>
      {children && <div className="mt-4 max-w-2xl text-[15px] leading-relaxed text-cream-200/80 sm:text-base">{children}</div>}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="panel flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 text-4xl">{icon}</div>
      <div className="font-display text-2xl text-cream-50">{title}</div>
      {children && <div className="mt-2 max-w-md text-sm text-cream-300/80">{children}</div>}
    </div>
  );
}
