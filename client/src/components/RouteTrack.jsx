// RouteTrack.jsx
// ---------------------------------------------------------------
// The dashboard's centrepiece: your applications drawn as a transit
// line. Each stage is a stop, Offer is the destination, and
// Rejected branches off the line (it isn't a step towards an offer).
// Every stop is a link to the list filtered by that stage.
// ---------------------------------------------------------------
import { Link } from 'react-router-dom';

const STOPS = [
  { value: 'wishlist', label: 'Wishlist', note: 'Not applied yet' },
  { value: 'applied', label: 'Applied' },
  { value: 'online_test', label: 'Online test' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer', destination: true },
];

export default function RouteTrack({ byStatus }) {
  return (
    <div className="route" role="list" aria-label="Applications by stage">
      <div className="route-line" aria-hidden="true">
        <span className="route-line-planned" />
        <span className="route-line-main" />
      </div>

      {STOPS.map((stop) => {
        const count = byStatus[stop.value];
        return (
          <Link
            key={stop.value}
            to={`/applications?status=${stop.value}`}
            role="listitem"
            className={`stop stop-${stop.value} ${count > 0 ? 'is-occupied' : ''} ${stop.destination ? 'is-destination' : ''}`}
            aria-label={`${stop.label}: ${count}`}
          >
            <span className="stop-dot" aria-hidden="true" />
            <span className="stop-count">{count}</span>
            <span className="stop-label">{stop.label}</span>
            {stop.note && <span className="stop-note">{stop.note}</span>}
          </Link>
        );
      })}

      <Link
        to="/applications?status=rejected"
        className={`spur ${byStatus.rejected > 0 ? 'is-occupied' : ''}`}
        aria-label={`Rejected: ${byStatus.rejected}`}
      >
        <span className="spur-curve" aria-hidden="true" />
        <span className="spur-dot" aria-hidden="true" />
        <span className="spur-text">
          <strong>{byStatus.rejected}</strong> rejected
        </span>
      </Link>
    </div>
  );
}
