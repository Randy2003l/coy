import { useCallback, useEffect, useRef, useState } from "react";
import { SwipeCard } from "./SwipeCard";
import { MatchModal } from "./MatchModal";
import { MatchesList } from "./MatchesList";

const STACK = 3; // cards rendered at once (top + 2 behind)

export function Discover() {
  const [view, setView] = useState("swipe"); // "swipe" | "matches"
  const [profiles, setProfiles] = useState(null);
  const [matches, setMatches] = useState(null);
  const [newMatch, setNewMatch] = useState(null);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null); // { text, kind, key }
  const topCard = useRef(null);

  const loadFeed = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/feed", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setProfiles((await res.json()).profiles);
    } catch {
      setError("Couldn’t load profiles. Check your connection and try again.");
    }
  }, []);

  const loadMatches = useCallback(async () => {
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      if (res.ok) setMatches((await res.json()).matches);
    } catch {
      /* matches view will keep showing its loading state */
    }
  }, []);

  useEffect(() => {
    loadFeed();
    loadMatches();
  }, [loadFeed, loadMatches]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1400);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSwiped = useCallback(async (profile, direction) => {
    // Optimistically remove the card so the next one is immediately interactive.
    setProfiles((ps) => ps?.filter((p) => p.id !== profile.id) ?? ps);
    setToast({
      text: direction === "like" ? `You liked ${profile.name}` : `Passed on ${profile.name}`,
      kind: direction,
      key: Date.now(),
    });

    try {
      const res = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: profile.id, direction }),
      });
      if (res.status === 409) return; // already recorded (e.g. another tab) — nothing to undo
      if (!res.ok) throw new Error();
      const result = await res.json();
      if (result.matched && result.match) {
        setNewMatch(result.match);
        setMatches((ms) => [result.match, ...(ms ?? [])]);
      }
    } catch {
      // Put the card back on top so the swipe can be retried.
      setProfiles((ps) => (ps && !ps.some((p) => p.id === profile.id) ? [profile, ...ps] : ps));
      setToast({ text: "Couldn’t save that swipe — try again", kind: "pass", key: Date.now() });
    }
  }, []);

  // Arrow keys on desktop.
  useEffect(() => {
    if (view !== "swipe" || newMatch) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") topCard.current?.swipe("like");
      if (e.key === "ArrowLeft") topCard.current?.swipe("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, newMatch]);

  const resetDemo = async () => {
    await fetch("/api/reset", { method: "POST" });
    setProfiles(null);
    setMatches(null);
    await Promise.all([loadFeed(), loadMatches()]);
  };

  const visible = profiles?.slice(0, STACK) ?? [];

  return (
    <section className="discover">
      <header className="discover__header">
        <div className="segmented" role="tablist" aria-label="Discover views">
          <button role="tab" aria-selected={view === "swipe"} onClick={() => setView("swipe")}>
            Discover
          </button>
          <button role="tab" aria-selected={view === "matches"} onClick={() => setView("matches")}>
            Matches{matches && matches.length > 0 ? <span className="badge">{matches.length}</span> : null}
          </button>
        </div>
      </header>

      {view === "matches" ? (
        <div className="discover__scroll">
          <MatchesList matches={matches} onDiscover={() => setView("swipe")} />
        </div>
      ) : error ? (
        <div className="empty">
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button className="btn btn--primary" onClick={loadFeed}>Retry</button>
        </div>
      ) : profiles === null ? (
        <div className="deck">
          <div className="card card--skeleton" />
        </div>
      ) : profiles.length === 0 ? (
        <div className="empty">
          <div className="empty__icon" aria-hidden>✨</div>
          <h2>You&rsquo;re all caught up</h2>
          <p>You&rsquo;ve seen everyone for now. Check back later for new people.</p>
          <button className="btn btn--primary" onClick={() => setView("matches")}>
            View matches
          </button>
          <button className="btn btn--ghost" onClick={resetDemo}>
            Reset demo
          </button>
        </div>
      ) : (
        <>
          <div className="deck">
            {visible
              .map((p, depth) => (
                <SwipeCard
                  key={p.id}
                  ref={depth === 0 ? topCard : undefined}
                  profile={p}
                  depth={depth}
                  onSwiped={(dir) => handleSwiped(p, dir)}
                />
              ))
              .reverse()}
          </div>
          <div className="actions">
            <button
              className="action action--pass"
              aria-label="Pass"
              title="Pass (←)"
              onClick={() => topCard.current?.swipe("pass")}
            >
              <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
            <button
              className="action action--like"
              aria-label="Like"
              title="Like (→)"
              onClick={() => topCard.current?.swipe("like")}
            >
              <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden>
                <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.9 0 6.1 4.2 4.6 7.7C19.5 16.4 12 21 12 21z" />
              </svg>
            </button>
          </div>
          <p className="hint">Drag the card, tap the buttons, or use ← → keys</p>
        </>
      )}

      {toast && (
        <div key={toast.key} className={`toast toast--${toast.kind}`} role="status">
          {toast.text}
        </div>
      )}

      {newMatch && (
        <MatchModal
          match={newMatch}
          onClose={() => setNewMatch(null)}
          onViewMatches={() => {
            setNewMatch(null);
            setView("matches");
          }}
        />
      )}
    </section>
  );
}
