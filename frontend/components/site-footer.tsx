import Link from 'next/link';
import { Logo } from './logo';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div style={{ maxWidth: 320 }}>
            <Logo />
            <p className="muted small" style={{ marginTop: 14 }}>
              A recruitment platform connecting companies and candidates — from job post to signed offer.
            </p>
          </div>
          <div className="footer-links">
            <div>
              <h4>Product</h4>
              <Link href="/jobs">Browse jobs</Link>
              <Link href="/#features">Features</Link>
              <Link href="/#how-it-works">How it works</Link>
            </div>
            <div>
              <h4>Account</h4>
              <Link href="/login">Sign in</Link>
              <Link href="/register">Create an account</Link>
              <Link href="/register?type=company">For companies</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} HireFlow</span>
          <span>Built with Next.js, NestJS &amp; PostgreSQL</span>
        </div>
      </div>
    </footer>
  );
}
