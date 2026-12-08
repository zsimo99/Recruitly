import { Cta } from '@/components/marketing/cta';
import { Features } from '@/components/marketing/features';
import { Hero } from '@/components/marketing/hero';
import { HowItWorks } from '@/components/marketing/how-it-works';
import { LatestJobs } from '@/components/marketing/latest-jobs';
import { Marquee } from '@/components/marketing/marquee';

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Features />
      <HowItWorks />
      <LatestJobs />
      <Cta />
    </>
  );
}
