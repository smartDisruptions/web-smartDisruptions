import Link from 'next/link';
import { RevealOnScroll } from '@/components/ui';
import Kiru from '@/components/kiru/Kiru';
import { IconArrowRight } from '@/components/icons';

/**
 * The Learn card: a sticky note with Kiru reading on top, pointing to /learn.
 * It closes the pages that show what was built (the build pages, the shelves,
 * the arcade, the models page), so a visitor who wants the how and why knows
 * where to go next. Same words as the sign-up forms: learning together.
 */
export default function LearnCard({
  className = 'mt-28',
}: {
  className?: string;
}) {
  return (
    <RevealOnScroll>
      <div className={`relative mx-auto max-w-lg ${className}`}>
        <Kiru
          pose="read"
          className="pointer-events-none absolute -top-[5.6rem] right-5 h-28 w-auto"
        />
        <div className="sd-note px-7 pt-9 pb-8 text-center">
          <p
            className="sd-kicker"
            style={{
              color:
                'color-mix(in srgb, var(--sd-sticky-ink) 80%, transparent)',
            }}
          >
            Learn together
          </p>
          <p className="font-display mt-3 text-3xl leading-tight sm:text-4xl">
            Let&rsquo;s learn to build websites, apps and games.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--sd-sticky-ink)]/80">
            No hype. Just learning together.
          </p>
          <Link
            href="/learn"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--sd-sticky-ink)] px-7 py-2 font-bold text-[var(--sd-sticky-ink)] transition-[translate,scale,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[var(--sd-sticky-ink)]/5 active:scale-[0.97]"
          >
            Learn with me
            <IconArrowRight size={18} />
          </Link>
        </div>
      </div>
    </RevealOnScroll>
  );
}
