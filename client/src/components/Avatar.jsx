import { useState } from "react";

/** Profile photo with an initials fallback if the placeholder image fails to load. */
export function Avatar({ profile, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    const hue = [...profile.id].reduce((h, c) => h + c.charCodeAt(0) * 37, 0) % 360;
    return (
      <div
        className={`${className} avatar-fallback`}
        style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 60%), hsl(${(hue + 50) % 360} 70% 45%))` }}
        aria-label={profile.name}
      >
        {profile.name[0]}
      </div>
    );
  }
  return (
    <img
      src={profile.photo}
      alt={profile.name}
      className={className}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
