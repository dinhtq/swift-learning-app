/**
 * Put keyboard focus at the top of the current page: its main heading if it
 * has one, else the content region. Used after navigating and when the menu closes.
 */
export function focusContent() {
  const main = document.getElementById('main')
  if (!main) return
  const target = main.querySelector<HTMLElement>('h1') ?? main
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1
  target.focus({ preventScroll: true })
}
