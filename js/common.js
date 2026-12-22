const num=n=>String(n).padStart(2,'0')

const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('')
// 網址 n 從 1 開始
function selectedIndex(count){
 const n=Number(new URLSearchParams(location.search).get('n'))
 return Number.isInteger(n)&&n>=1&&n<=count?n-1:0
}
function selectChoice(){
 const choices=document.querySelectorAll('.choice')
 const index=selectedIndex(choices.length)
 choices.forEach((a,i)=>a.setAttribute('aria-current',String(i===index)))
 return index
}
function setPager(file,index,count,label){
 const arrows=document.querySelectorAll('footer a')
 arrows[0].href=file+'.html?n='+((index+count-1)%count+1)
 arrows[1].href=file+'.html?n='+((index+1)%count+1)
 document.querySelector('footer span').textContent=label
}

// 共用頁首：子頁沿用主分類的選取色，網址參數不影響判斷。
function renderHeader() {
  const current = location.pathname.split('/').pop() || 'index.html'
  const home = current === 'index.html'
  const parade = [
    ['服裝與道具', 'costume.html'],
    ['陣頭角色', 'role.html'],
    ['陣型與動作', 'formation.html']
  ]
  const sections = [
    ['認識婆姐', home ? '#about' : 'index.html#about', 'about.html'],
    ['圖鑑', 'colloection.html', 'character.html'],
    ['傳說', 'legend.html', 'legend_comparison.html'],
    ['藝陣', ...parade.map(([, url]) => url)],
    ['文化演變', 'heritage.html']
  ]
  const links = sections.map(([label, href, ...children]) => {
    const state = current === href ? ' aria-current="page"'
      : children.includes(current) ? ' aria-current="location"' : ''
    if (label === '藝陣') {
      const options = parade.map(([title, url]) =>
        `<a href="${url}"${current === url ? ' aria-current="page"' : ''}>${title}</a>`
      )
      return `<div class="parade-nav">
        <button type="button" aria-expanded="false" aria-controls="parade-links"${state ? ' aria-current="location"' : ''}>藝陣</button>
        <div id="parade-links" inert>${options.join('')}</div>
      </div>`
    }
    return `<a href="${href}"${state}>${label}</a>`
  })
  document.querySelector('.site-header').innerHTML = `
    <a id="brand" href="${home ? '#top' : 'index.html'}"${home ? ' aria-current="page"' : ''}>婆庇平安</a>
    <nav aria-label="主要導覽">${links.join('')}</nav>`
}
renderHeader()

// 藝陣選單：滑入預覽，點擊固定；鍵盤可用 Tab、方向鍵與 Escape。
function setupParadeNav() {
  const group = document.querySelector('.parade-nav')
  const toggle = group.querySelector('button')
  const panel = group.querySelector('#parade-links')
  const links = [...panel.querySelectorAll('a')]
  let pinned = false
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open))
    panel.inert = !open
    if (!open) pinned = false
  }
  group.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setOpen(true)
  })
  group.addEventListener('pointerleave', () => {
    if (!pinned && !panel.contains(document.activeElement)) setOpen(false)
  })
  toggle.addEventListener('click', () => {
    pinned = !pinned
    setOpen(pinned)
  })
  document.addEventListener('pointerdown', event => {
    if (!group.contains(event.target)) setOpen(false)
  })
  group.addEventListener('focusout', event => {
    if (!group.contains(event.relatedTarget)) setOpen(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.inert) {
      if (group.contains(document.activeElement)) toggle.focus()
      setOpen(false)
      return
    }
    if (!group.contains(event.target) || !['ArrowDown','ArrowUp'].includes(event.key)) return
    event.preventDefault()
    pinned = true
    setOpen(true)
    const i = links.indexOf(event.target)
    const next = event.key === 'ArrowDown' ? i + 1 : (i < 0 ? links.length - 1 : i - 1)
    links[(next + links.length) % links.length].focus()
  })
}
setupParadeNav()
