// AuthShell.jsx
// The split layout for the login and sign-up pages: the form on the
// left, and on the right a short animation of one application
// travelling along the route from Applied to Offer.
// The animation is pure CSS (see .demo-* in styles.css) and is
// switched off for people who prefer reduced motion.
import Logo from './Logo.jsx';

const DEMO_STOPS = ['Applied', 'Online test', 'Interview', 'Offer'];

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <div className="auth-form-side">
        <Logo size={32} />
        <div className="auth-form-wrap">{children}</div>
        <p className="auth-foot">Built for placement season.</p>
      </div>

      <aside className="auth-story" aria-hidden="true">
        <h2 className="auth-story-title">
          Every application
          <br />
          lifts the tide.
        </h2>

        <div className="demo">
          <div className="demo-track">
            <span className="demo-fill" />
            {DEMO_STOPS.map((label, i) => (
              <span key={label} className={`demo-stop demo-stop-${i}`} style={{ left: `${(i / 3) * 100}%` }}>
                <span className="demo-dot" />
                <span className="demo-label">{label}</span>
              </span>
            ))}
            <span className="demo-ticket">
              <strong>Freshworks</strong>
              <span>Full Stack Engineer</span>
            </span>
          </div>
        </div>

        <p className="auth-story-copy">
          Move applications between stages, see how well your resume fits each job description, and get reminded when
          it's time to follow up.
        </p>
      </aside>
    </div>
  );
}
