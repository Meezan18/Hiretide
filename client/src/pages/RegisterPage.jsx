// RegisterPage.jsx
// Instead of one useState per input, one object holds the whole form.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';
import Field from '../components/Field.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  // One change handler for all inputs, using each input's "name"
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/profile', { replace: true, state: { welcome: true } });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  const fieldError = (name) => error?.details?.[name];

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Create your account</h1>
        <p className="auth-sub">Free, and takes under a minute.</p>

        {error && Object.keys(error.details).length === 0 && <div className="alert alert-error">{error.message}</div>}

        <Field label="Full name" error={fieldError('name')}>
          <input name="name" value={form.name} onChange={handleChange} autoComplete="name" required />
        </Field>
        <Field label="Email" error={fieldError('email')}>
          <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" required />
        </Field>
        <Field label="Password" error={fieldError('password')} hint="At least 8 characters">
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </Field>

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
