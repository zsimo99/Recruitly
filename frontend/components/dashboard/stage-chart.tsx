'use client';

import { ChartBar, Table2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Fragment, useState } from 'react';
import { STAGES, type Application, type Stage } from '@/lib/api';
import { pluralize } from '@/lib/format';
import { FUNNEL, STAGE_META } from '@/lib/stages';
import { Button, cls, EASE } from '../ui';

/**
 * Applicants per pipeline stage. One series, so one colour; "Rejected" is context and
 * drawn in the muted gray below a divider. Every bar is labelled at its end, rows show a
 * tooltip on hover and keyboard focus, and a table view holds the same numbers.
 */
export function StageChart({ apps }: { apps: Application[] }) {
  const [asTable, setAsTable] = useState(false);
  const counts = Object.fromEntries(STAGES.map((s) => [s, apps.filter((a) => a.stage === s).length])) as Record<Stage, number>;
  const total = apps.length;
  const max = Math.max(1, ...Object.values(counts));
  const rows: Stage[] = [...FUNNEL, 'rejected'];
  const share = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Applicants by stage</h2>
          <p className="card-subtitle">
            {total ? `Where your ${pluralize(total, 'candidate')} are right now, across all jobs` : 'Candidates appear here as soon as they apply'}
          </p>
        </div>
        <Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable((t) => !t)} icon={asTable ? <ChartBar size={15} /> : <Table2 size={15} />}>
          {asTable ? 'Chart' : 'Table'}
        </Button>
      </div>

      {asTable ? (
        <table className="table">
          <thead>
            <tr>
              <th>Stage</th>
              <th className="num">Applicants</th>
              <th className="num">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s}>
                <td>{STAGE_META[s].label}</td>
                <td className="num">{counts[s]}</td>
                <td className="num">{share(counts[s])}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <motion.div className="funnel" role="list" aria-label="Applicants by stage" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
          {rows.map((s, i) => {
            const n = counts[s];
            return (
              <Fragment key={s}>
                {s === 'rejected' && <div className="funnel-sep" role="presentation" />}
                <div className="funnel-row" role="listitem" tabIndex={0} aria-label={`${STAGE_META[s].label}: ${n} applicants, ${share(n)}% of all`}>
                  <span className="funnel-label">{STAGE_META[s].label}</span>
                  <div className="funnel-track" aria-hidden>
                    {n > 0 && (
                      <motion.span
                        className={cls('funnel-bar', s === 'rejected' && 'muted')}
                        style={{ width: `calc((100% - 44px) * ${n / max})` }}
                        variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.8, delay: i * 0.07, ease: EASE } } }}
                      />
                    )}
                    <motion.span className="funnel-value" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.4, delay: 0.45 + i * 0.07 } } }}>
                      {n}
                    </motion.span>
                  </div>
                  <div className="funnel-tip" aria-hidden>
                    <strong>{n}</strong>
                    <span>{STAGE_META[s].label} · {share(n)}% of all applicants</span>
                  </div>
                </div>
              </Fragment>
            );
          })}
        </motion.div>
      )}
    </section>
  );
}
