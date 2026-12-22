// 閱讀進度跟隨實際捲動，保留自然瀏覽與頁內錨點。
const indicator = document.querySelector('.scroll-indicator')
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight
  const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0
  indicator.style.setProperty('--scroll-progress', progress)
}
window.addEventListener('scroll', updateProgress, { passive: true })
window.addEventListener('resize', updateProgress)
window.addEventListener('pageshow', updateProgress)
new ResizeObserver(updateProgress).observe(document.querySelector('main'))
