// 只觀察分區位置，不攔截滾輪、鍵盤或觸控捲動。
const hint = document.querySelector('.scroll-indicator')
const aboutLink = document.querySelector('.site-header a[href="#about"]')
const hero = document.querySelector('.hero')
function updateScrollHint() {
  const showAbout = hero.getBoundingClientRect().bottom <= window.innerHeight / 2
  // 隨捲動同步移動，抵達第二屏才淡出。
  const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight))
  hint.style.setProperty('--scroll-progress', progress)
  hint.classList.toggle('is-hidden', progress >= 1)
  if (showAbout && !aboutLink.hasAttribute('aria-current')) aboutLink.setAttribute('aria-current', 'location')
  else if (!showAbout) aboutLink.removeAttribute('aria-current')
}
window.addEventListener('scroll', updateScrollHint, { passive: true })
window.addEventListener('resize', updateScrollHint)
updateScrollHint()

// 只接收介紹頁的高度，不改變首頁原生捲動。
const aboutFrame = document.querySelector('#about iframe')
window.addEventListener('message', event => {
  if (event.source !== aboutFrame.contentWindow || event.data?.type !== 'about-height') return
  const height = event.data.height
  if (Number.isFinite(height) && height > 0) aboutFrame.style.setProperty('--about-height', height + 'px')
})
