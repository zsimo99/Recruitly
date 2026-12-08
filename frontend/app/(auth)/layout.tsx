import { AuthVisual } from '@/components/auth/auth-visual';
import { Logo } from '@/components/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <div className="auth-main">
        <Logo />
        <main className="auth-content">
          <div>{children}</div>
        </main>
        <p className="auth-foot">© HireFlow · Hiring, beautifully orchestrated.</p>
      </div>
      <AuthVisual />
    </div>
  );
}
