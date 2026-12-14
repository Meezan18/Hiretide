// ProfilePage.jsx - edit your name and paste your resume text.
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Field from '../components/Field.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { useToast } from '../ToastContext.jsx';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const toast = useToast();

  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .getProfile()
      .then((p) => setForm({ name: p.name, resumeText: p.resumeText }))
      .catch(setError);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const profile = await api.updateProfile(form);
      setUser({ ...user, name: profile.name }); // update the navbar greeting
      toast.show('Profile saved');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  if (!form && error) return <div className="alert alert-error">{error.message}</div>;
  if (!form) return <div className="page"><SkeletonRows rows={5} /></div>;

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <div>
          <h1>Profile</h1>
          <p className="page-sub">Your resume text is what each job description is compared against.</p>
        </div>
      </header>

      {location.state?.welcome && !form.resumeText && (
        <div className="alert alert-info">
          Welcome! Paste your resume below. It's used to score how well you match each job.
        </div>
      )}

      <form className="panel form" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error.message}</div>}

        <Field label="Name" error={error?.details?.name}>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Email">
          <input value={user.email} disabled />
        </Field>
        <Field
          label="Resume text"
          error={error?.details?.resumeText}
          hint="Open your resume PDF, select all, copy and paste here. Plain text is fine."
        >
          <textarea
            rows={16}
            value={form.resumeText}
            onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
            placeholder="Skills: JavaScript, React, Node.js…"
          />
        </Field>

        <div className="form-actions">
          <span className="char-count">{form.resumeText.length.toLocaleString('en-IN')} / 30,000 characters</span>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
