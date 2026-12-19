import { useSyncExternalStore } from 'react'

const KEY = 'agentris:tema'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

function readSaved() {
  try {
    return window.localStorage.getItem(KEY) || 'sistem'
  } catch {
    return 'sistem'
  }
}

function snapshotOf(tema) {
  return { tema, gelap: tema === 'gelap' || (tema === 'sistem' && media.matches) }
}

let state = snapshotOf(readSaved())

function commit(tema) {
  state = snapshotOf(tema)
  document.documentElement.classList.toggle('dark', state.gelap)
  listeners.forEach((listener) => listener())
}

media.addEventListener('change', () => state.tema === 'sistem' && commit('sistem'))

function setTema(tema) {
  try {
    window.localStorage.setItem(KEY, tema)
  } catch {
    // Penyimpanan tidak bisa dipakai: tema hanya berlaku sampai halaman dimuat ulang.
  }
  commit(tema)
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// tema: 'terang' | 'gelap' | 'sistem'; gelap: tema yang sedang tampil.
export function useTheme() {
  const { tema, gelap } = useSyncExternalStore(subscribe, () => state)
  return { tema, gelap, setTema, toggle: () => setTema(gelap ? 'terang' : 'gelap') }
}
