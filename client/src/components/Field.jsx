// Field.jsx - a label + input + error message, used by every form.
// `children` is whatever you put between <Field> and </Field>.
export default function Field({ label, error, hint, children }) {
  return (
    <label className={`field ${error ? 'field-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-message">{error}</span>}
    </label>
  );
}
