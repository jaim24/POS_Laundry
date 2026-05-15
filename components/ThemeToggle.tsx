'use client'

import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    queueMicrotask(() => setMounted(true))
  }, [])

  if (!mounted) {
    return (
      <button
        aria-label="Toggle Theme"
        type="button"
        className="p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      >
        <div className="w-5 h-5" />
      </button>
    )
  }

  return (
    <button
      aria-label="Toggle Theme"
      type="button"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      title={theme === 'dark' ? 'Pindah ke Light Mode' : 'Pindah ke Dark Mode'}
      className="relative p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--neutral-light)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] overflow-hidden group"
    >
      <div className="relative w-5 h-5">
        <Sun
          className={`absolute inset-0 w-5 h-5 text-yellow-400 transition-all duration-500 ${
            theme === 'dark'
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-0 opacity-0'
          }`}
        />
        <Moon
          className={`absolute inset-0 w-5 h-5 text-[var(--text-primary)] transition-all duration-500 ${
            theme === 'dark'
              ? '-rotate-90 scale-0 opacity-0'
              : 'rotate-0 scale-100 opacity-100'
          }`}
        />
      </div>

      {/* Ripple effect on click */}
      <span className="absolute inset-0 rounded-full bg-[var(--primary)] opacity-0 group-active:opacity-20 transition-opacity duration-200" />
    </button>
  )
}
