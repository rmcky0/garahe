import type { SVGProps } from 'react';

export default function TireIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.25" strokeWidth="2.1" />
      <circle cx="12" cy="12" r="6.35" strokeWidth="1.25" opacity="0.8" />
      <path
        d="m9.5 3.1.55 1.9m4.45-1.9-.55 1.9M4.5 5.2l1.35 1.4m12.3-1.4-1.35 1.4M3.1 9.5l1.9.55m14-.55-1.9.55M3.1 14.5l1.9-.55m14 .55-1.9-.55m-12.6 4.3 1.35-1.4m12.3 1.4-1.35-1.4m-6.2 2.6.55-1.9m3.9 1.9-.55-1.9"
        strokeWidth="1.25"
      />
      <circle cx="12" cy="12" r="3.15" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
