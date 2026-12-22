// x、y 為原圖百分比。未畫出的道具省略座標，僅在右側輪播顯示。
// 01-mask.png 實際為上衣，面具取自 07-all.png 左上格。
const items = [
  { name: '面具', image: '07-all.png', mask: true, x: 36, y: 21.8, side: 'left',
    description: '面具以細長的眉眼、紅唇和暈紅的雙頰，勾勒出婆姐的神情。' },
  { name: '霞帔', image: '04-cape.png', x: 20, y: 49, side: 'left',
    description: '霞帔從肩頭垂下，兩側的圓點紋飾沿著衣緣排列，一路延伸到下襬。' },
  { name: '上衣', image: '05-top.png', x: 48, y: 30, side: 'right',
    description: '紅色上衣的領口與袖緣以淺色滾邊勾勒，腰間束著深色腰帶。' },
  { name: '裙子', image: '06-skirt.png', x: 38, y: 80, side: 'left',
    description: '深綠色長裙飾有縱向線條，裙襬的紅色飾帶與上衣相呼應。' },
  { name: '傘', image: '03-parasol.png', x: 78, y: 9, side: 'right',
    description: '婆姐一手握住傘柄，撐開的傘面高過頭頂，傘骨從中心向外舒展。' },
  { name: '扇子', image: '02-fan.png', x: 49, y: 40, side: 'right',
    description: '婆姐手持扇子，配合陣頭舞步與動作。' },
  { name: '手套', image: '08-gloves.png',
    description: '淺色手套在手腕處綴有紅色飾帶，帶上的圓點與霞帔的紋樣相呼應。' },
  { name: '檳榔', image: '09-plant.png',
    description: '檳榔是婆姐耳側的傳統裝飾。圖中以一顆青綠的果實和一片葉子呈現。' }
]
const model = document.querySelector('.model')
const info = document.querySelector('.item-info')
const preview = document.querySelector('.item-image')
const image = preview.querySelector('img')
const description = document.querySelector('#item-description')
const markers = new Map()
items.forEach((item, i) => {
  if (!item.side) return
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'marker ' + item.side
  button.textContent = item.name
  button.style.setProperty('--x', item.x + '%')
  button.style.setProperty('--y', item.y + '%')
  button.addEventListener('click', () => selectItem(i))
  model.append(button)
  markers.set(i, button)
})

let current = selectedIndex(items.length)
let timer
function renderItem() {
  const item = items[current]
  markers.forEach((marker, i) => marker.setAttribute('aria-pressed', String(i === current)))
  preview.classList.toggle('mask', !!item.mask)
  image.src = 'img/costume/' + item.image
  image.alt = item.name
  document.querySelector('#item-name').textContent = item.name
  description.textContent = item.description
  info.classList.remove('switching')
}

function selectItem(index, updateURL = true) {
  const next = (index + items.length) % items.length
  if (next === current) return
  current = next
  if (updateURL) history.pushState(null, '', '?n=' + (current + 1))
  clearTimeout(timer)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return renderItem()
  info.classList.add('switching')
  timer = setTimeout(renderItem, 120)
}
document.querySelector('.previous').addEventListener('click', () => selectItem(current - 1))
document.querySelector('.following').addEventListener('click', () => selectItem(current + 1))
window.addEventListener('popstate', () => selectItem(selectedIndex(items.length), false))
renderItem()
