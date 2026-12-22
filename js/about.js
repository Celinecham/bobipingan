// 首頁嵌入時依內容回報高度，避免第二條捲軸。
if (window.parent !== window) {
  document.body.classList.add('embedded')
  document.querySelectorAll('main a').forEach(link => link.target = '_top')
  const article = document.querySelector('article')
  new ResizeObserver(() => {
    const style = getComputedStyle(document.querySelector('main'))
    const height = article.offsetHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    window.parent.postMessage({ type: 'about-height', height: Math.ceil(height) }, '*')
  }).observe(article)
}
