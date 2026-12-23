const root = document.documentElement
document.querySelector('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try {
    localStorage.theme = root.dataset.theme
  } catch {}
}

const input = document.querySelector('input[type=search]')
document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    !event.metaKey &&
    !event.ctrlKey &&
    event.target !== input
  ) {
    event.preventDefault()
    if (input) input.focus()
    else document.querySelector('[aria-label="搜索"]').click()
  }
})
if (input) {
  const notes = JSON.parse(document.querySelector('#index').textContent)
  const rows = [...document.querySelectorAll('.row')]
  function filter() {
    const query = input.value.trim().toLowerCase()
    let count = 0
    rows.forEach((row, i) => {
      row.hidden = !(row.textContent + notes[i]).toLowerCase().includes(query)
      if (!row.hidden) count++
    })
    document.querySelector('#count').textContent = count
      ? count + ' 篇笔记'
      : '没有找到笔记，试试其他关键词。'
  }
  input.addEventListener('input', filter)
  filter()
}
