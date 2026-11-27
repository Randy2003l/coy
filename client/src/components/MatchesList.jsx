import { Avatar } from "./Avatar";

function timeAgo(iso) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function MatchesList({ matches, onDiscover }) {
  if (!matches) return <div className="center muted">Loading matches…</div>;

  if (matches.length === 0) {
    return (
      <div className="empty">
        <div className="empty__icon" aria-hidden>💌</div>
        <h2>No matches yet</h2>
        <p>When someone you like likes you back, they&rsquo;ll show up here.</p>
        <button className="btn btn--primary" onClick={onDiscover}>
          Start swiping
        </button>
      </div>
    );
  }

  return (
    <ul className="matches">
      {matches.map((m) => (
        <li key={m.profile.id} className="matches__item">
          <Avatar profile={m.profile} className="matches__photo" />
          <div className="matches__body">
            <div className="matches__name">
              {m.profile.name}, {m.profile.age}
            </div>
            <div className="matches__meta">{m.profile.location}</div>
            <div className="matches__meta">Matched {timeAgo(m.matchedAt)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
