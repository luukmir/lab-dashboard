import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#18181B',
        }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128" fill="none">
          <defs>
            <clipPath id="apple-flask-shape">
              <path d="M28 3H36C37.7 3 39 4.3 39 6V24.5L53.6 49.4C56.4 54 53.1 60 47.7 60H16.3C10.9 60 7.6 54 10.4 49.4L25 24.5V6C25 4.3 26.3 3 28 3Z" />
            </clipPath>
            <linearGradient id="apple-google-stack" x1="16" y1="3" x2="48" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EA4335" />
              <stop offset="26%" stopColor="#EA4335" />
              <stop offset="33%" stopColor="#FBBC04" />
              <stop offset="50%" stopColor="#FBBC04" />
              <stop offset="57%" stopColor="#34A853" />
              <stop offset="74%" stopColor="#34A853" />
              <stop offset="81%" stopColor="#4285F4" />
              <stop offset="100%" stopColor="#4285F4" />
            </linearGradient>
          </defs>

          <g clipPath="url(#apple-flask-shape)">
            <rect x="0" y="0" width="64" height="64" fill="url(#apple-google-stack)" />
          </g>
        </svg>
      </div>
    ),
    {
      ...size,
    },
  );
}
