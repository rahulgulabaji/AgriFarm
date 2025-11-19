import type { SVGProps } from "react";

export const Logo = (props: SVGProps<SVGSVGElement>) => (
  <div className="flex items-center gap-2" {...props}>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8 text-primary"
    >
      <path d="M11 20A7 7 0 0 1 4 13H2a9 9 0 0 0 18 0h-2a7 7 0 0 1-7 7Z" />
      <path d="M12 12A4.95 4.95 0 0 1 15 8.5c0-1.48-1.03-3.24-2.5-4.5C11.53 3.24 10.5 4.48 10.5 6a4.95 4.95 0 0 0 1.5 6Z" />
    </svg>
    <span className="font-headline text-2xl font-bold text-foreground">AgriGigs</span>
  </div>
);

export const TractorIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 4h18" />
      <path d="M12 4v10" />
      <path d="m12 14-3.5 4" />
      <path d="m15.5 18-3.5-4" />
      <path d="M3 11h18" />
      <path d="M7 11v7" />
      <path d="M17 11v7" />
      <path d="M3 18h18" />
    </svg>
  );
