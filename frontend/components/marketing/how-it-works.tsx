'use client';

import { Building2, FileUp, Rocket, Search, ShieldCheck, TrendingUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { EASE, Segmented } from '../ui';
import { Reveal, SectionHead } from './reveal';

const FLOWS = {
  companies: [
    { icon: Building2, title: 'Create your company', text: 'Sign up as a company in under a minute — your account is the company owner.' },
    { icon: ShieldCheck, title: 'Get verified', text: 'A HireFlow admin reviews and approves your company. You’ll get an email the moment it’s done.' },
    { icon: Rocket, title: 'Hire your team', text: 'Post jobs, invite recruiters, move candidates through your pipeline and schedule interviews.' },
  ],
  candidates: [
    { icon: Search, title: 'Find a role', text: 'Browse open positions from verified companies and filter by title, company or location.' },
    { icon: FileUp, title: 'Apply with your CV', text: 'Drop in a PDF or Word CV, add a cover letter and apply in seconds.' },
    { icon: TrendingUp, title: 'Track your progress', text: 'Follow every stage and interview from your dashboard — and your inbox.' },
  ],
};
type Flow = keyof typeof FLOWS;

export function HowItWorks() {
  const [flow, setFlow] = useState<Flow>('companies');
  return (
    <section className="section" id="how-it-works">
      <div className="container">
        <SectionHead eyebrow="How it works" title="Three steps. Zero friction." sub="Whether you’re hiring or looking for your next role, getting started takes minutes." />
        <Reveal className="row" y={12}>
          <div style={{ margin: '0 auto 56px' }}>
            <Segmented
              id="flow"
              label="Audience"
              value={flow}
              onChange={setFlow}
              options={[
                { value: 'companies', label: 'For companies' },
                { value: 'candidates', label: 'For candidates' },
              ]}
            />
          </div>
        </Reveal>
        <AnimatePresence mode="wait">
          <motion.div key={flow} className="steps" initial="hidden" animate="show" exit="exit" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
            <motion.div
              className="steps-line"
              variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1, ease: EASE } }, exit: { opacity: 0 } }}
            />
            {FLOWS[flow].map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                className="step"
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                  exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
                }}
              >
                <div className="step-icon">
                  <Icon size={26} />
                  <span className="step-num">{i + 1}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
