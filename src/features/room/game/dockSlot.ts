import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

/** The place just above the game dock (and its reactions), for what must be seen now. */
const slotStore = createStore<{ el: HTMLElement | null }>()(() => ({ el: null }))

export const setDockSlot = (el: HTMLElement | null) => slotStore.setState({ el })
export const useDockSlot = () => useStore(slotStore, (s) => s.el)
