import { Sparkle } from 'lucide-react';

const STACK = ['Next.js 16', 'React 19', 'NestJS', 'TypeScript', 'PostgreSQL', 'TypeORM', 'Docker Compose', 'Motion', 'JWT auth', 'Nodemailer'];

export function Marquee() {
  return (
    <section className="marquee-section" aria-label="Technology stack">
      <p className="marquee-title">Built on a modern, production‑grade stack</p>
      <div className="marquee">
        <div className="marquee-track">
          {[...STACK, ...STACK].map((item, i) => (
            <span key={i} className="marquee-item" aria-hidden={i >= STACK.length || undefined}>
              <Sparkle size={14} /> {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
