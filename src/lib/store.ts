import { useSyncExternalStore } from 'react'
import { db } from './db'
import { newId } from './ids'
import { codeNumber } from './codes'
import { COLORS, type Bin, type Item } from './types'

export type State = {
  ready: boolean
  error: string | null
  bins: Bin[]
  items: Item[]
  /** Highest code number ever handed out, so deleted or printed codes are not reused. */
  lastCode: number
}

let state: State = { ready: false, error: null, bins: [], items: [], lastCode: 0 }
const listeners = new Set<() => void>()

function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  )
}

export const getState = () => state

export async function load() {
  try {
    const d = await db()
    const [bins, items, lastCode] = await Promise.all([
      d.getAll('bins'),
      d.getAll('items'),
      d.get('meta', 'lastCode'),
    ])
    set({ ready: true, bins, items, lastCode: typeof lastCode === 'number' ? lastCode : 0 })
  } catch {
    set({ ready: true, error: "This browser won't let Storage Kept save data. Private browsing can cause this." })
  }
}

/* ---------- helpers ---------- */

export const sortByCode = (a: Bin, b: Bin) => codeNumber(a.code) - codeNumber(b.code)
export const binByCode = (code: string) => state.bins.find((b) => b.code === code)
export const itemsIn = (items: Item[], binId: string) =>
  items.filter((i) => i.binId === binId).sort((a, b) => a.createdAt - b.createdAt)

function highestCode() {
  return Math.max(state.lastCode, ...state.bins.map((b) => codeNumber(b.code)))
}

export function nextCode() {
  return 'SK-' + String(highestCode() + 1).padStart(3, '0')
}

async function bumpLastCode(code: string) {
  const n = codeNumber(code)
  if (n > state.lastCode) {
    set({ lastCode: n })
    await (await db()).put('meta', n, 'lastCode')
  }
}

/** Mark codes up to and including this number as handed out (blank labels printed). */
export async function reserveThrough(n: number) {
  await bumpLastCode('SK-' + String(n).padStart(3, '0'))
}

export const highestCodeNumber = highestCode

/* ---------- bins ---------- */

export type BinInput = Pick<Bin, 'name' | 'type' | 'location' | 'color' | 'notes'>

export async function createBin(input: BinInput, code = nextCode()): Promise<Bin> {
  if (binByCode(code)) throw new Error('That code is already in use.')
  const now = Date.now()
  const bin: Bin = { id: newId(), code, ...input, createdAt: now, updatedAt: now }
  set({ bins: [...state.bins, bin] })
  await (await db()).add('bins', bin)
  await bumpLastCode(code)
  return bin
}

export async function updateBin(bin: Bin) {
  const next = { ...bin, updatedAt: Date.now() }
  set({ bins: state.bins.map((b) => (b.id === bin.id ? next : b)) })
  await (await db()).put('bins', next)
}

export type BinSnapshot = { bin: Bin; items: Item[] }

export async function deleteBin(id: string): Promise<BinSnapshot | null> {
  const bin = state.bins.find((b) => b.id === id)
  if (!bin) return null
  const items = state.items.filter((i) => i.binId === id)
  set({ bins: state.bins.filter((b) => b.id !== id), items: state.items.filter((i) => i.binId !== id) })
  const tx = (await db()).transaction(['bins', 'items'], 'readwrite')
  await Promise.all([tx.objectStore('bins').delete(id), ...items.map((i) => tx.objectStore('items').delete(i.id)), tx.done])
  return { bin, items }
}

export async function restoreBin(s: BinSnapshot) {
  set({ bins: [...state.bins, s.bin], items: [...state.items, ...s.items] })
  const tx = (await db()).transaction(['bins', 'items'], 'readwrite')
  await Promise.all([tx.objectStore('bins').put(s.bin), ...s.items.map((i) => tx.objectStore('items').put(i)), tx.done])
}

/* ---------- items ---------- */

export async function addItem(binId: string, name: string, qty: number): Promise<Item> {
  const now = Date.now()
  const item: Item = { id: newId(), binId, name, qty: Math.max(1, qty), note: '', createdAt: now, updatedAt: now }
  set({ items: [...state.items, item] })
  await (await db()).add('items', item)
  return item
}

export async function updateItem(item: Item) {
  const next = { ...item, qty: Math.max(1, Math.round(item.qty) || 1), updatedAt: Date.now() }
  set({ items: state.items.map((i) => (i.id === item.id ? next : i)) })
  await (await db()).put('items', next)
}

export async function deleteItem(id: string): Promise<Item | null> {
  const item = state.items.find((i) => i.id === id)
  if (!item) return null
  set({ items: state.items.filter((i) => i.id !== id) })
  await (await db()).delete('items', id)
  return item
}

export async function restoreItem(item: Item) {
  set({ items: [...state.items, item] })
  await (await db()).put('items', item)
}

/* ---------- sample data ---------- */

export async function loadSample() {
  const note = 'Sample bin. Edit or delete it anytime.'
  const sample: [string, string, string, string, [string, number][]][] = [
    ['Holiday decor', 'Tote', 'Garage', COLORS[1], [['String lights', 6], ['Tree topper star', 1], ['Extension cords', 3], ['Wreath hooks', 4]]],
    ['Car care', 'Bin', 'Garage', COLORS[0], [['Jumper cables', 1], ['Microfiber towels', 12], ['Tire inflator', 1], ['Spare fuses', 1]]],
    ['Camping kitchen', 'Tote', 'Attic', COLORS[3], [['Propane stove', 1], ['Cast iron skillet', 1], ['Headlamps', 3], ['Collapsible water jug', 1]]],
  ]
  for (const [name, type, location, color, items] of sample) {
    const bin = await createBin({ name, type, location, color, notes: note })
    for (const [n, q] of items) await addItem(bin.id, n, q)
  }
}
