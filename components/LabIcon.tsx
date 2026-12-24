import { useId } from 'react';

interface Props {
  className?: string;
}

export function LabIcon({ className }: Props) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const clipId = `flask-shape-${id}`;
  const gradId = `google-stack-${id}`;
  const glowRedId = `glow-red-${id}`;
  const glowYellowId = `glow-yellow-${id}`;
  const glowBlueId = `glow-blue-${id}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M28 3H36C37.7 3 39 4.3 39 6V24.5L53.6 49.4C56.4 54 53.1 60 47.7 60H16.3C10.9 60 7.6 54 10.4 49.4L25 24.5V6C25 4.3 26.3 3 28 3Z" />
        </clipPath>

        <linearGradient id={gradId} x1="16" y1="3" x2="48" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA4335" />
          <stop offset="26%" stopColor="#EA4335" />
          <stop offset="33%" stopColor="#FBBC04" />
          <stop offset="50%" stopColor="#FBBC04" />
          <stop offset="57%" stopColor="#34A853" />
          <stop offset="74%" stopColor="#34A853" />
          <stop offset="81%" stopColor="#4285F4" />
          <stop offset="100%" stopColor="#4285F4" />
        </linearGradient>

        <radialGradient id={glowRedId} cx="0.35" cy="0.14" r="0.38">
          <stop offset="0%" stopColor="#FF5C6B" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#EA4335" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glowYellowId} cx="0.72" cy="0.34" r="0.34">
          <stop offset="0%" stopColor="#FFE042" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FBBC04" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glowBlueId} cx="0.62" cy="0.9" r="0.45">
          <stop offset="0%" stopColor="#2B7BFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#4285F4" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="64" height="64" fill={`url(#${gradId})`} />
        <rect x="0" y="0" width="64" height="64" fill={`url(#${glowRedId})`} />
        <rect x="0" y="0" width="64" height="64" fill={`url(#${glowYellowId})`} />
        <rect x="0" y="0" width="64" height="64" fill={`url(#${glowBlueId})`} />
      </g>
    </svg>
  );
}
