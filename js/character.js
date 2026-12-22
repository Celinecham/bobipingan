// 詳情、插圖與返回位置使用同一個宮位編號。
const index = selectedIndex(people.length)
const person = people[index]
const backLink = document.querySelector('#brand')
backLink.textContent = '← 返回圖鑑'
backLink.href = 'colloection.html?n=' + (index + 1)

document.title = '婆庇平安｜' + person.palace + ' ' + person.name
document.querySelector('#palace').textContent = person.palace
document.querySelector('#character-name').textContent = person.name
const figure = document.querySelector('.character-figure')
figure.alt = person.palace + person.name + '全身插圖'
figure.src = person.image

for (const field of ['description', 'prop']) {
  const paragraph = document.getElementById(field)
  if (person[field]) {
    paragraph.textContent = (field === 'prop' ? '代表道具：' : '') + person[field]
    paragraph.hidden = false
  }
}
