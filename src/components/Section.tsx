import { ChevronRight } from "lucide-react";
import Link from "next/link";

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
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="eyebrow mb-1.5">{eyebrow}</div>}
        <h2 className="h-display text-[26px] leading-tight sm:text-[32px]">{title}</h2>
      </div>
      {children}
      {href && (
        <Link href={href} className="group flex shrink-0 items-center gap-1 text-sm text-cream-300 hover:text-gold-300">
          {linkLabel}
          <ChevronRight size={16} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="container-x pb-6 pt-8 sm:pt-12">
      <div className="eyebrow mb-3">{eyebrow}</div>
      <h1 className="h-display max-w-3xl text-[38px] leading-[1.02] sm:text-[56px]">{title}</h1>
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
