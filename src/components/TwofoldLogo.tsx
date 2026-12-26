export function TwofoldLogo() {
  return (
    <span className="logo-link">
      <svg
        className="logo-mark"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="6"
          y="10"
          width="34"
          height="44"
          rx="10"
          transform="rotate(-10 6 10)"
          fill="#4F46E5"
        />
        <rect
          x="24"
          y="10"
          width="34"
          height="44"
          rx="10"
          transform="rotate(10 58 10)"
          fill="#EA580C"
          fillOpacity="0.92"
        />
        <path
          d="M32 19L35.2 28.8L45 32L35.2 35.2L32 45L28.8 35.2L19 32L28.8 28.8L32 19Z"
          fill="#FAF9F6"
        />
      </svg>
      <span>Twofold</span>
    </span>
  );
}
