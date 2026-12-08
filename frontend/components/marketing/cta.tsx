'use client';

import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '../ui';
import { Reveal } from './reveal';

export function Cta() {
  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <Reveal>
          <div className="cta-card">
            <h2>
              Ready to build your <span className="gradient-text">dream team</span>?
            </h2>
            <p>Create a company account in a minute, or browse the roles that are open right now.</p>
            <div className="row" style={{ justifyContent: 'center', marginTop: 32 }}>
              <ButtonLink href="/register?type=company" variant="primary" size="lg" iconRight={<ArrowRight size={18} className="icon-nudge" />}>
                Create a company account
              </ButtonLink>
              <ButtonLink href="/jobs" size="lg">Browse jobs</ButtonLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
