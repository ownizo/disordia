export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="6" y="10" width="28" height="30" rx="4" fill="#1c1612" transform="rotate(-8 20 25)" />
      <rect x="10" y="14" width="20" height="3" rx="1" fill="#f4ebdd" transform="rotate(-8 20 25)" />
      <circle cx="33" cy="34" r="7" fill="#e23b2a" />
      <circle cx="33" cy="34" r="2.2" fill="#e6b325" />
      <rect x="30.6" y="18" width="3" height="12" rx="1" fill="#1c1612" />
    </svg>
  );
}
