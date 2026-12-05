/**
 * Pure-CSS SVG line-drawing loader for real loading states (app/loading.tsx).
 * Appears automatically only when a route takes time to fetch/render and disappears
 * immediately when content arrives — zero artificial delay on fast pages.
 */
export function FlatelSvgLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-canvas/96 backdrop-blur-xs text-fg select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,193,120,0.08)_0%,transparent_58%)]"
      />

      <div className="relative flex flex-col items-center gap-5 px-6">
        <svg
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-24 w-24 sm:h-28 sm:w-28 text-gold"
          aria-hidden="true"
        >
          <path
            d="M24 24 H136 V136 H24 Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeOpacity="0.85"
            pathLength={100}
            className="animate-flatel-draw"
          />
          <path
            d="M80 18 L142 80 L80 142 L18 80 Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.65"
            pathLength={100}
            className="animate-flatel-draw-delay"
          />
          <circle
            cx="80"
            cy="80"
            r="38"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.35"
          />
          <path
            d="M66 104 V56 H98 M66 80 H90"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="square"
            pathLength={100}
            className="animate-flatel-draw"
          />
        </svg>

        <div className="flex flex-col items-center text-center">
          <span className="font-heading text-xl sm:text-2xl tracking-[0.28em] text-fg">
            FLATEL
          </span>
          <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.34em] text-gold/85">
            HOSPITALITY
          </span>
        </div>
      </div>
    </div>
  );
}
