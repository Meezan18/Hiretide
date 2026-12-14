// ToastContext.jsx
// ---------------------------------------------------------------
// Small notifications that slide in at the bottom of the screen,
// e.g. "Moved Zoho to Interview  [Undo]".
//
// Any component can call:
//   const toast = useToast();
//   toast.show('Saved');
//   toast.show('Deleted Zoho', { action: { label: 'Undo', onClick: fn } });
//   toast.error('Could not save');
// ---------------------------------------------------------------
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, { kind = 'info', action, duration = 4500 } = {}) => {
      const id = nextId++;
      // Keep at most 3 on screen
      setToasts((list) => [...list.slice(-2), { id, message, kind, action }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), duration),
      );
      return id;
    },
    [dismiss],
  );

  // useMemo keeps the same object between renders, so components
  // using it don't re-render or re-run effects unnecessarily
  const api = useMemo(
    () => ({
      show: (message, options) => push(message, options),
      error: (message, options) => push(message, { kind: 'error', duration: 6000, ...options }),
      dismiss,
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* aria-live: screen readers announce new toasts */}
      <div className="toasts" aria-live="polite" role="status">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            <span>{t.message}</span>
            {t.action && (
              <button
                className="toast-action"
                onClick={() => {
                  t.action.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button className="toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss notification">
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
