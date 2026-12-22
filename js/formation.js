// 900 × 500 舞台。站位是構圖示意，並非個別舞者的傳統步譜。
// 陣式與搖擺動作參照國家文化記憶庫「金門迎城隍」
// https://tcmb.culture.tw/zh-tw/detail?id=20131004000005&indexCode=BOCH_CountryCulture_51
const floor = document.querySelector('.floor')
const choices = [...document.querySelectorAll('.formations button')]
const play = document.querySelector('#play')
const restart = document.querySelector('#restart')
const routes = document.querySelector('#routes')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const count = 12
const sequence = fn => Array.from({ length: count }, (_, i) => fn(i))
function polar(angle, radius) {
  return [450 + radius * Math.cos(angle), 250 + radius * Math.sin(angle)]
}
const patterns = [
  {
    text: '十二位婆姐前後相隨，排成一列。圖中以右方為前進方向，虛線標出隊伍的行進軸線。',
    size: 52, advance: 74, lines: [308],
    points: sequence(i => [780 - i * 65, 250])
  },
  {
    text: '十二人分成兩列，每列六人。兩列朝同一方向前進，可比較前後間距與左右隊形。',
    size: 80, advance: 112, lines: [212, 404],
    points: sequence(i => [670 - Math.floor(i / 2) * 108, 150 + i % 2 * 192])
  },
  {
    text: '外圈八把傘標出八個方位，內圈四把傘圍繞中心。播放時，傘面輕擺，提示隊伍的節奏。',
    size: 72,
    points: sequence(i => i < 8 ? polar(i * Math.PI / 4, 190) : polar((i + .5) * Math.PI / 2, 79))
  },
  {
    text: '從中心往外看，四組傘各自向同一側轉折，合起來呈現「卍」字的輪廓。',
    size: 66,
    points: sequence(i => {
      const a = Math.floor(i / 3) * Math.PI / 2
      const [x, y] = [[74, 0], [165, 0], [165, -91]][i % 3]
      return [450 + x * Math.cos(a) - y * Math.sin(a), 250 + x * Math.sin(a) + y * Math.cos(a)]
    })
  },
  {
    text: '十二把傘沿圓周等距排列，首尾相接。這裡展示圓形隊伍的相對位置，不指定繞行方向。',
    size: 72,
    points: sequence(i => polar(i * Math.PI / 6, 187))
  },
  {
    text: '由內向外排列的傘面勾勒出盤繞的形狀。圖中以螺旋呈現陣名的意象，未標示個別走位。',
    size: 55,
    points: sequence(i => polar(i * .83 - 1, 72 + i * 11))
  }
]
const umbrellas = sequence(i => {
  const node = document.createElement('div')
  node.className = 'canopy'
  node.setAttribute('aria-hidden', 'true')
  node.style.setProperty('--silk', i === 0 ? '#d99a31' : i % 2 ? '#de6752' : '#226052')
  floor.append(node)
  return node
})
const distance = (a,b) => Math.hypot(a[0] - b[0], a[1] - b[1])
// 以最小總平方距離配對新舊位置，避免換陣時互相穿越。
function matchPositions(from, to) {
  const memo = new Map()
  function cost(i, used) {
    if (i === count) return 0
    if (memo.has(used)) return memo.get(used).cost
    let best = Infinity, slot
    for (let j = 0; j < count; j++) {
      if (used & (1 << j)) continue
      const value = distance(from[i], to[j]) ** 2 + cost(i + 1, used | (1 << j))
      if (value < best) { best = value; slot = j }
    }
    memo.set(used, { cost: best, slot })
    return best
  }
  cost(0, 0)
  let used = 0
  return from.map(() => {
    const { slot } = memo.get(used)
    used |= 1 << slot
    return to[slot]
  })
}
let current, points, diameter, targets, frame
let elapsed = 0, playing = false, moving = false
const duration = 6000
function draw(coords, size, tilt = 0) {
  points = coords
  diameter = size
  // 過渡途中也以最近兩傘的距離限制直徑。
  coords.forEach((p, i) => {
    for (let j = 0; j < i; j++) diameter = Math.min(diameter, distance(p, coords[j]) * .87)
  })
  umbrellas.forEach((node, i) => {
    node.style.left = points[i][0] / 9 + '%'
    node.style.top = points[i][1] / 5 + '%'
    node.style.width = diameter / 9 + '%'
    node.style.rotate = tilt + 'deg'
  })
}
function setPlaying(value) {
  playing = value
  const label = playing ? '暫停' : '播放'
  play.setAttribute('aria-label', label)
  play.title = label
  play.querySelector('path').setAttribute('d', playing ? 'M5 4h5v16H5z M14 4h5v16H14z' : 'M6 3L21 12 6 21Z')
}
function choose(index) {
  cancelAnimationFrame(frame)
  elapsed = 0
  setPlaying(false)
  current = index
  const pattern = patterns[index]
  choices.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)))
  document.querySelector('#pattern-name').textContent = choices[index].textContent
  document.querySelector('#pattern-description').textContent = pattern.text
  routes.innerHTML = (pattern.lines || []).map(y => `<path d="M65 ${y}H835"/>`).join('')
  targets = points ? matchPositions(points, pattern.points) : pattern.points
  moving = !!points && !reduced.matches
  if (!moving) return draw(targets, pattern.size)
  const start = performance.now(), from = points, initialSize = diameter
  function move(now) {
    const t = Math.min(1, Math.max(0, (now - start) / 650))
    const k = (1 - Math.cos(Math.PI * t)) / 2
    draw(from.map(([x,y],i) => [x + k * (targets[i][0] - x), y + k * (targets[i][1] - y)]),
      initialSize + k * (pattern.size - initialSize))
    if (t < 1) frame = requestAnimationFrame(move)
    else {
      moving = false
      if (playing) startPlayback(true)
    }
  }
  frame = requestAnimationFrame(move)
}
// 縱隊示意整隊前進，其餘陣式僅以傘面擺動示意節奏。
function startPlayback(reset) {
  // 切換尚未結束時先記錄播放意圖，避免人物跳到終點。
  if (moving) return setPlaying(true)
  cancelAnimationFrame(frame)
  if (reset || elapsed >= duration) elapsed = 0
  const start = performance.now() - elapsed
  const pattern = patterns[current]
  setPlaying(true)
  function tick(now) {
    elapsed = Math.max(0, Math.min(duration, now - start))
    const t = elapsed / duration
    const sway = Math.sin(8 * Math.PI * t)
    const advance = (pattern.advance || 0) * (1 - Math.cos(Math.PI * t)) / 2
    draw(targets.map(([x,y]) => [x + advance + 10 * sway, y]), pattern.size, 12 * sway)
    if (elapsed < duration) frame = requestAnimationFrame(tick)
    else setPlaying(false)
  }
  frame = requestAnimationFrame(tick)
}
choices.forEach((button, i) => button.addEventListener('click', () => {
  if (current === i) return
  history.pushState(null, '', '?n=' + (i + 1))
  choose(i)
}))
play.addEventListener('click', () => {
  if (!playing) return startPlayback(false)
  if (!moving) cancelAnimationFrame(frame)
  setPlaying(false)
})
restart.addEventListener('click', () => startPlayback(true))
window.addEventListener('popstate', () => choose(selectedIndex(patterns.length)))
choose(selectedIndex(patterns.length))
