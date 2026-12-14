import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

export default function NotFoundPage() {
  return (
    <div className="lost">
      <Logo size={32} />
      <h1>This stop isn't on the route.</h1>
      <p className="muted">The page you opened doesn't exist, or the link is out of date.</p>
      <Link className="btn btn-primary" to="/">
        Go to dashboard
      </Link>
    </div>
  );
}
