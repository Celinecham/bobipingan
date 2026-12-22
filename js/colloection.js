// 以下是各 PNG 最後一列腳底像素的位置。
const feet = [1728,1726,1739,1729,1734,1751,1731,1743,1739,1746,1738,1741]
const total = people.length
const lineup = document.querySelector('.lineup')
const details = document.querySelector('.details')
const narrow = matchMedia('(max-width: 720px)')
const medium = matchMedia('(max-width: 960px)')
const wrapIndex = value => (value + total) % total
const detailURL = i => 'character.html?n=' + (i + 1)

// 返回連結以 n 指定人物，瀏覽器上一頁則沿用此歷史紀錄的選取位置。
let current = history.state?.galleryIndex ?? selectedIndex(total)
const figures = people.map((person, i) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'figure'
  button.style.setProperty('--foot', (1773 - feet[i]) / 1774 * 100 + '%')
  const image = new Image()
  image.src = person.image
  image.alt = ''
  image.draggable = false
  button.append(image)
  button.addEventListener('click', () => {
    if (current === i) location.href = detailURL(i)
    else showPerson(i)
  })
  lineup.append(button)
  return button
})

function showPerson(index) {
  current = wrapIndex(index)
  const limit = narrow.matches ? 1 : medium.matches ? 2 : 3
  figures.forEach((figure, i) => {
    const offset = wrapIndex(i - current + total / 2) - total / 2
    const distance = Math.abs(offset)
    // 僅在畫面外重排跨過循環接縫的人物，避免從畫面中央穿過。
    figure.classList.toggle('wrap', Math.abs(offset - Number(figure.dataset.slot)) > total / 2)
    figure.dataset.slot = offset
    figure.dataset.distance = distance
    figure.style.setProperty('--side', Math.sign(offset))
    figure.toggleAttribute('inert', distance > limit)
    if (distance > limit) figure.setAttribute('aria-hidden', 'true')
    else figure.removeAttribute('aria-hidden')
    figure.tabIndex = distance ? -1 : 0
    figure.setAttribute('aria-label', (distance ? '選取' : '查看詳情，') + people[i].palace + '，' + people[i].name)
  })
  const { palace, name } = people[current]
  document.querySelector('#palace').textContent = palace
  document.querySelector('#person-name').textContent = name
  details.href = detailURL(current)
  history.replaceState({ galleryIndex: current }, "")
}

document.querySelector('.prev').addEventListener('click', () => showPerson(current - 1))
document.querySelector('.next-person').addEventListener('click', () => showPerson(current + 1))
document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.preventDefault()
  const focused = lineup.contains(document.activeElement)
  showPerson(current + (event.key === 'ArrowRight' ? 1 : -1))
  if (focused) figures[current].focus({ preventScroll: true })
})
for (const query of [medium, narrow]) query.addEventListener('change', () => showPerson(current))
showPerson(current)
