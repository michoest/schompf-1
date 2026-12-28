import { nextTick } from 'vue'

/**
 * Inhalt oberhalb einblenden, ohne dass die Ansicht springt: `el` bleibt an seiner Stelle auf dem Bildschirm.
 * Safari (iPhone) hält die Position nicht von selbst; Chrome schon – dann ist die Korrektur 0.
 * Zweimal korrigieren: sobald die neuen Elemente stehen und nachdem ihr Inhalt geladen ist.
 */
export async function keepInView(el, change) {
  if (!el) return change()
  const top = el.getBoundingClientRect().top
  const container = el.parentElement
  const fix = () => {
    if (!el.isConnected) return
    const delta = el.getBoundingClientRect().top - top
    if (!delta) return
    // kurze Seite: so viel Höhe geben, dass sich der neue Inhalt oberhalb wegscrollen lässt
    const missing = window.scrollY + delta + window.innerHeight - document.documentElement.scrollHeight
    if (missing > 0 && container) container.style.minHeight = `${container.offsetHeight + missing}px`
    window.scrollBy(0, delta)
  }
  const done = change()
  await nextTick()
  fix()
  await done
  await nextTick()
  fix()
}
