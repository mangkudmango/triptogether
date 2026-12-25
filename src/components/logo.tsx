export function Logo() {
  return (
    <div className="flex flex-col items-center">
      <div className="font-wordmark text-[38px] leading-none font-extrabold tracking-tight">
        <span className="text-secondary-foreground">trip</span>together
      </div>
      <svg width="252" height="40" viewBox="0 0 252 40" aria-hidden="true" className="mt-0.5">
        <path d="M10 33C74 39 140 31 190 13" fill="none" stroke="#7C5CFC" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 9" />
        <g transform="translate(188 2) rotate(-12)">
          <path d="M0 3L34 14L0 25L9 14Z" fill="#7C5CFC" />
          <path d="M9 14H34L9 25Z" fill="#5B3FD0" />
        </g>
      </svg>
    </div>
  );
}
