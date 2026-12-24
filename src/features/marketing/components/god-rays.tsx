/** Slow rays of the brand's light, behind the top of a page. The page is relative and clips them */
export function GodRays() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-32 right-[8%] h-140 w-52 motion-safe:animate-[ray-drift_10s_linear_infinite] bg-linear-to-b from-primary/35 via-chart-3/18 to-transparent blur-2xl dark:from-secondary/28 dark:via-chart-3/16" />

      <div className="absolute -top-24 right-[24%] h-125 w-40 motion-safe:animate-[ray-drift_13s_linear_-4s_infinite] bg-linear-to-b from-chart-3/30 via-primary/15 to-transparent blur-2xl dark:from-chart-2/22 dark:via-chart-3/12" />

      <div className="absolute -top-20 right-[40%] h-110 w-28 motion-safe:animate-[ray-drift_9s_linear_-7s_infinite] bg-linear-to-b from-primary/25 via-chart-3/10 to-transparent blur-xl dark:from-secondary/18 dark:via-chart-2/10" />

      <div className="absolute -top-28 left-[20%] h-120 w-36 motion-safe:animate-[ray-drift_15s_linear_-10s_infinite] bg-linear-to-b from-primary/28 via-chart-3/14 to-transparent blur-2xl dark:from-secondary/22 dark:via-chart-3/12" />
    </div>
  )
}
