import { cn } from "@/lib/utils/cn";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("w-7 h-7 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id="rapidchat-bg"
          x1="8"
          y1="6"
          x2="56"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#18181b" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
        <linearGradient
          id="rapidchat-accent"
          x1="18"
          y1="12"
          x2="46"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3cfb5a" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        fill="url(#rapidchat-bg)"
        stroke="#3cfb5a"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      <path
        d="M17 22C17 17.5817 20.5817 14 25 14H39C43.4183 14 47 17.5817 47 22V34C47 38.4183 43.4183 42 39 42H29.5L21 49.5V42H25C20.5817 42 17 38.4183 17 34V22Z"
        fill="url(#rapidchat-accent)"
        fillOpacity="0.16"
        stroke="url(#rapidchat-accent)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M34.5 19L25.5 29.5H31.5L29.5 37L38.5 26.5H32.5L34.5 19Z"
        fill="url(#rapidchat-accent)"
      />
    </svg>
  );
}
