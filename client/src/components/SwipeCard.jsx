import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from "react";
import { Avatar } from "./Avatar";

const THRESHOLD = 110; // px of horizontal drag needed to commit a swipe
const FLICK_VELOCITY = 0.6; // px/ms — a fast flick commits even if short
const FLY_MS = 320;

/**
 * A draggable profile card.
 * - depth 0 is the top (interactive) card; 1+ are stacked behind it.
 * - The ref exposes swipe("like" | "pass") so buttons/keys can trigger the same animation.
 */
export const SwipeCard = forwardRef(function SwipeCard({ profile, depth, onSwiped }, ref) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(null); // "like" | "pass" | null
  const start = useRef(null);
  const committed = useRef(false);
  const isTop = depth === 0;

  const fly = useCallback(
    (dir) => {
      if (committed.current) return;
      committed.current = true;
      setDragging(false);
      setLeaving(dir);
      window.setTimeout(() => onSwiped(dir), FLY_MS);
    },
    [onSwiped],
  );

  useImperativeHandle(ref, () => ({ swipe: fly }), [fly]);

  const onPointerDown = (e) => {
    if (!isTop || committed.current || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    setDragging(true);
  };

  const onPointerMove = (e) => {
    if (!start.current) return;
    setPos({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.4 });
  };

  const onPointerUp = (e) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const dt = Math.max(1, e.timeStamp - start.current.t);
    const velocity = dx / dt;
    start.current = null;
    setDragging(false);

    if (Math.abs(dx) > THRESHOLD || (Math.abs(velocity) > FLICK_VELOCITY && Math.abs(dx) > 30)) {
      fly(dx > 0 ? "like" : "pass");
    } else {
      setPos({ x: 0, y: 0 }); // spring back
    }
  };

  let x = pos.x;
  let y = pos.y;
  if (leaving) {
    const w = Math.max(window.innerWidth, 480);
    x = (leaving === "like" ? 1 : -1) * w * 1.3;
    y = pos.y + 40;
  }
  const rotate = Math.max(-25, Math.min(25, x / 18));
  const likeOpacity = leaving === "like" ? 1 : Math.min(1, Math.max(0, pos.x / THRESHOLD));
  const passOpacity = leaving === "pass" ? 1 : Math.min(1, Math.max(0, -pos.x / THRESHOLD));

  const transform = isTop
    ? `translate(${x}px, ${y}px) rotate(${rotate}deg)`
    : `translateY(${depth * 10}px) scale(${1 - depth * 0.04})`;

  return (
    <article
      className={`card${isTop ? " card--top" : ""}`}
      style={{
        transform,
        transition: dragging ? "none" : `transform ${leaving ? FLY_MS : 280}ms cubic-bezier(.2,.8,.3,1)`,
        zIndex: 10 - depth,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-hidden={!isTop}
      aria-label={isTop ? `${profile.name}, ${profile.age}` : undefined}
    >
      <Avatar profile={profile} className="card__photo" />
      <div className="card__shade" />

      <div className="stamp stamp--like" style={{ opacity: likeOpacity }}>LIKE</div>
      <div className="stamp stamp--pass" style={{ opacity: passOpacity }}>NOPE</div>

      <div className="card__info">
        <h2>
          {profile.name} <span className="card__age">{profile.age}</span>
        </h2>
        <p className="card__loc">
          <PinIcon /> {profile.location}
        </p>
        <p className="card__bio">{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </article>
  );
});

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
    </svg>
  );
}
