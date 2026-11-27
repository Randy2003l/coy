import { useEffect, useRef } from "react";
import { Avatar } from "./Avatar";

export function MatchModal({ match, onClose, onViewMatches }) {
  const btn = useRef(null);
  useEffect(() => {
    btn.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="match" role="dialog" aria-modal="true" aria-labelledby="match-title">
      <div className="match__confetti" aria-hidden>
        {Array.from({ length: 18 }, (_, i) => (
          <span key={i} style={{ "--i": i }} />
        ))}
      </div>
      <h2 id="match-title" className="match__title">It&rsquo;s a match!</h2>
      <p className="match__sub">You and {match.profile.name} liked each other.</p>
      <div className="match__pair">
        <div className="match__you" aria-label="You">You</div>
        <Avatar profile={match.profile} className="match__them" />
      </div>
      <div className="match__actions">
        <button ref={btn} className="btn btn--primary" onClick={onViewMatches}>
          View matches
        </button>
        <button className="btn btn--ghost" onClick={onClose}>
          Keep swiping
        </button>
      </div>
    </div>
  );
}
