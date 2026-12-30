"use client"

import * as React from "react"
import { useTheme } from "next-themes"

export function ToggleSwitch() {
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is only known in the browser, so the label is filled in after hydration.
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  const isDark = resolvedTheme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={!mounted ? "Toggle theme" : isDark ? "Turn the light on" : "Turn the light off"}
      className="grid h-11 w-11 flex-none place-items-center rounded-full border border-line"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="overflow-hidden rounded-full">
        <circle cx="10" cy="10" r="9" fill="var(--fg)" />
        <circle className="moon" cx="14" cy="7" r="7.5" fill="var(--bg)" />
      </svg>
    </button>
  )
}
