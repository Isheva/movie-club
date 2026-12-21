import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Star } from "./Decor";
import { Illustration, type IllustrationName } from "./Illustrations";

export function SectionHead({
  eyebrow,
  title,
  href,
  linkLabel = "See all",
  children,
  art,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  children?: React.ReactNode;
  art?: IllustrationName;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div className="flex min-w-0 items-end gap-3">
        {art && <Illustration name={art} className="-mb-1 h-14 w-14 shrink-0 -rotate-6 sm:h-[72px] sm:w-[72px]" />}
      <div className="min-w-0">
        {eyebrow && <div className="script -mb-1 text-[22px] leading-none sm:text-[26px]">{eyebrow}</div>}
        <h2 className="h-display flex items-center gap-3 text-[27px] leading-tight sm:text-[34px]">
          {title}
          <Star className="hidden h-4 w-4 shrink-0 text-berry-600 sm:block" />
        </h2>
        <div className="stitch mt-2 h-[1.5px] w-28" />
      </div>
      </div>
      {children}
      {href && (
        <Link
          href={href}
          className="section-link group flex shrink-0 items-center gap-1 text-[13px] font-bold text-berry-700 underline decoration-berry-600/40 decoration-dotted underline-offset-4 hover:decoration-solid"
        >
          {linkLabel}
          <ChevronRight size={16} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
  art,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  art?: IllustrationName;
}) {
  return (
    <div className={`container-x relative pb-6 pt-10 sm:pt-14 ${art ? "pr-28 sm:pr-48 lg:pr-64" : ""}`}>
      {art && (
        <Illustration
          name={art}
          className="pointer-events-none absolute right-3 top-4 h-24 w-24 rotate-6 sm:right-8 sm:top-8 sm:h-40 sm:w-40 lg:h-52 lg:w-52"
        />
      )}
      <div className="script mb-1 text-[26px] leading-none sm:text-[32px]">{eyebrow}</div>
      <h1 className="h-display max-w-3xl text-[40px] leading-[1.02] sm:text-[60px]">{title}</h1>
      <div className="flourish mt-4 max-w-xs text-xs">
        <Star className="h-3 w-3" />
      </div>
      {children && <div className="mt-4 max-w-2xl text-[15px] leading-relaxed text-cream-200/80 sm:text-base">{children}</div>}
    </div>
  );
}

export function Empty({ icon, title, children, art }: { icon: string; title: string; children?: React.ReactNode; art?: IllustrationName }) {
  return (
    <div className="panel flex flex-col items-center px-6 py-12 text-center">
      {art ? <Illustration name={art} className="mb-3 h-28 w-28" /> : <div className="mb-3 text-4xl">{icon}</div>}
      <div className="font-display text-2xl text-cream-50">{title}</div>
      {children && <div className="mt-2 max-w-md text-sm text-cream-300/80">{children}</div>}
    </div>
  );
}
