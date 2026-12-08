import { ArrowLeft, Search } from 'lucide-react';
import { Aurora } from '@/components/marketing/aurora';
import { ButtonLink } from '@/components/ui';

export default function NotFound() {
  return (
    <main className="not-found">
      <Aurora />
      <div style={{ position: 'relative' }}>
        <div className="not-found-code gradient-text">404</div>
        <h1 style={{ fontSize: 28, marginTop: 8 }}>This page took another offer.</h1>
        <p className="muted" style={{ marginTop: 10 }}>The page you’re looking for doesn’t exist or has moved.</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 28 }}>
          <ButtonLink href="/" variant="primary" icon={<ArrowLeft size={16} />}>Back home</ButtonLink>
          <ButtonLink href="/jobs" icon={<Search size={16} />}>Browse jobs</ButtonLink>
        </div>
      </div>
    </main>
  );
}
