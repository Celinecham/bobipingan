// 沿用首頁進度軌道，讀到底時保留末端位置。
const indicator = document.querySelector('.scroll-indicator')
const origins = document.querySelector('#origins')
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight
  const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0
  indicator.style.setProperty('--scroll-progress', progress)
}
window.addEventListener('scroll', updateProgress, { passive: true })
window.addEventListener('resize', updateProgress)
window.addEventListener('pageshow', updateProgress)
updateProgress()

// 初次進入第二段時淡入，不干預原生捲動。
const reveal = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  origins.classList.add('is-visible')
  reveal.disconnect()
}, { threshold: .12 })
reveal.observe(origins)
