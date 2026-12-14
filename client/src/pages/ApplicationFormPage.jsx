// ApplicationFormPage.jsx
// ONE form used for both "Add" (/applications/new) and "Edit"
// (/applications/5/edit). If the URL has an :id, we're editing.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { STATUSES } from '../constants.js';
import Field from '../components/Field.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { useToast } from '../ToastContext.jsx';

const EMPTY_FORM = {
  company: '',
  role: '',
  location: '',
  jobUrl: '',
  status: 'applied',
  appliedOn: new Date().toLocaleDateString('en-CA'), // today, as YYYY-MM-DD
  followUpOn: '',
  jobDescription: '',
  notes: '',
};

export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(isEdit ? null : EMPTY_FORM);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // When editing, load the existing application into the form
  useEffect(() => {
    if (!isEdit) return;
    api
      .getApplication(id)
      .then((app) => {
        // Inputs can't show null, so turn nulls into ''
        const values = {};
        for (const key of Object.keys(EMPTY_FORM)) values[key] = app[key] ?? '';
        setForm(values);
      })
      .catch(setError);
  }, [id, isEdit]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const saved = isEdit ? await api.updateApplication(id, form) : await api.createApplication(form);
      toast.show(isEdit ? `Saved ${saved.company}` : `Added ${saved.company}`);
      navigate(`/applications/${saved.id}`);
    } catch (err) {
      setError(err);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  if (!form && error) return <div className="alert alert-error">{error.message}</div>;
  if (!form) return <div className="page"><SkeletonRows rows={6} /></div>;

  const fieldError = (name) => error?.details?.[name];

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <div>
          <h1>{isEdit ? `Edit ${form.company || 'application'}` : 'Add application'}</h1>
          <p className="page-sub">Only company and role are required. You can fill in the rest later.</p>
        </div>
      </header>

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        {error && <div className="alert alert-error">{error.message}</div>}

        <div className="form-row">
          <Field label="Company" error={fieldError('company')}>
            <input name="company" value={form.company} onChange={handleChange} placeholder="e.g. Zoho" autoFocus />
          </Field>
          <Field label="Role" error={fieldError('role')}>
            <input name="role" value={form.role} onChange={handleChange} placeholder="e.g. Full Stack Developer" />
          </Field>
        </div>

        <div className="form-row">
          <Field label="Location" error={fieldError('location')}>
            <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Bengaluru / Remote" />
          </Field>
          <Field label="Status" error={fieldError('status')}>
            <select name="status" value={form.status} onChange={handleChange}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Job posting link" error={fieldError('jobUrl')}>
          <input name="jobUrl" type="url" value={form.jobUrl} onChange={handleChange} placeholder="https://…" />
        </Field>

        <div className="form-row">
          <Field label="Applied on" error={fieldError('appliedOn')}>
            <input name="appliedOn" type="date" value={form.appliedOn} onChange={handleChange} />
          </Field>
          <Field label="Follow up on" error={fieldError('followUpOn')} hint="You'll see it on the dashboard when due">
            <input name="followUpOn" type="date" value={form.followUpOn} onChange={handleChange} />
          </Field>
        </div>

        <Field
          label="Job description"
          error={fieldError('jobDescription')}
          hint="Paste the full description to get a resume match score"
        >
          <textarea name="jobDescription" rows={8} value={form.jobDescription} onChange={handleChange} />
        </Field>

        <Field label="Notes" error={fieldError('notes')}>
          <textarea
            name="notes"
            rows={4}
            value={form.notes}
            onChange={handleChange}
            placeholder="Referral from…, recruiter name, interview rounds…"
          />
        </Field>

        <div className="form-actions">
          <Link className="btn btn-ghost" to={isEdit ? `/applications/${id}` : '/applications'}>
            Cancel
          </Link>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </div>
  );
}
