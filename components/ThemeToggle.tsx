'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

function getPrefs(): { theme?: string; accent?: string } {
  try { return JSON.parse(localStorage.getItem('3tree_ui_prefs') || '{}') } catch { return {} }
}
function savePrefs(patch: Record<string, string>) {
  const prefs = { ...getPrefs(), ...patch }
  localStorage.setItem('3tree_ui_prefs', JSON.stringify(prefs))
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const prefs = getPrefs()
    const isDark = prefs.theme === 'dark' ||
      (!prefs.theme && window.matchMedia('(prefers-color-scheme: dark)').matches)
    setDark(isDark)
  }, [])

  function toggle() {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
    savePrefs({ theme: next ? 'dark' : 'light' })
  }

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.85 }}
      className="w-8 h-8 rounded-full flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors"
      title={dark ? 'Modalità chiara' : 'Modalità scura'}
    >
      {dark ? '☀️' : '🌙'}
    </motion.button>
  )
}
