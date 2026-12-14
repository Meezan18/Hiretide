// StatusBadge.jsx - a small coloured label. A tiny, reusable component.
// "props" are the inputs a component receives: <StatusBadge status="offer" />
import { statusLabel } from '../constants.js';

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{statusLabel(status)}</span>;
}
