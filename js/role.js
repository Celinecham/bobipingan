// 與首頁相同，進度線只跟隨實際捲動位置。
const indicator = document.querySelector('.scroll-indicator')
function updateRoleProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight
  const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0
  indicator.style.setProperty('--scroll-progress', progress)
}
window.addEventListener('scroll', updateRoleProgress, { passive: true })
window.addEventListener('resize', updateRoleProgress)
window.addEventListener('pageshow', updateRoleProgress)
updateRoleProgress()
