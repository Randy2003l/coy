import { useState } from "react";
import { Discover } from "./components/Discover";



export function App() {
  const [tab, setTab] = useState("discover");

  return (
    <div className="shell">
      <main className="shell__main">
        {/* Home is intentionally a blank placeholder for Coy's existing experience. */}
        {tab === "home" ? <div className="home" /> : <Discover />}
      </main>

      <nav className="tabbar" aria-label="Main">
        <button className="tabbar__item" aria-current={tab === "home" ? "page" : undefined} onClick={() => setTab("home")}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" strokeLinejoin="round" />
          </svg>
          <span>Home</span>
        </button>
        <button className="tabbar__item" aria-current={tab === "discover" ? "page" : undefined} onClick={() => setTab("discover")}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="5" y="3" width="14" height="18" rx="3" />
            <path d="M12 15s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z" fill="currentColor" stroke="none" />
          </svg>
          <span>Discover</span>
        </button>
      </nav>
    </div>
  );
}
