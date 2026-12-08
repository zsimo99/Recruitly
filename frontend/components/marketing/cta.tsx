'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getDemoInfo } from '@/lib/api';
import { ButtonLink } from '../ui';
import { Reveal } from './reveal';

export function Cta() {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    getDemoInfo().then((d) => setDemo(d.enabled));
  }, []);

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <Reveal>
          <div className="cta-card">
            <h2>
              Ready to build your <span className="gradient-text">dream team</span>?
            </h2>
            <p>Create a company account in a minute — or jump into the live demo and explore every role.</p>
            <div className="row" style={{ justifyContent: 'center', marginTop: 32 }}>
              <ButtonLink href="/register?type=company" variant="primary" size="lg" iconRight={<ArrowRight size={18} className="icon-nudge" />}>
                Create a company account
              </ButtonLink>
              {demo ? (
                <ButtonLink href="/login#demo" size="lg" icon={<Sparkles size={18} />}>Try the live demo</ButtonLink>
              ) : (
                <ButtonLink href="/jobs" size="lg">Browse jobs</ButtonLink>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
