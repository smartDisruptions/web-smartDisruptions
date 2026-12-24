import type { Metadata } from 'next';
import HeroScene from '@/components/home/hero/HeroScene';
import HeroSeam from '@/components/home/HeroSeam';
import RecentBuilds from '@/components/home/RecentBuilds';
import DojoMap from '@/components/home/DojoMap';
import AboutTeaser from '@/components/home/AboutTeaser';
import CTASection from '@/components/home/CTASection';
import '@/components/home/home.css';

// The root layout's title, words and share card are the home page's own;
// this adds the canonical the root can't carry (every page would inherit it).
export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// The newest notes, the reel of builds and the Market Storm panel moved to
// the work (now /apps) in October 2026. The four doors are Apps, Learn,
// Arcade and Writing (Josh, November 2026); the three Build rooms are
// reached through /learn, the page whose headline promises all three.
// The three newest builds sit between the hero and the doors (December
// 2026), so the page that says "here's what we built" shows some of it.
export default function Home() {
  return (
    <>
      <HeroScene />
      <HeroSeam />
      <RecentBuilds />
      <DojoMap />
      <AboutTeaser />
      <CTASection />
    </>
  );
}
