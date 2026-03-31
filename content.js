// 创建悬浮翻译框
const tooltip = document.createElement('div')
tooltip.style.cssText = `
  position: fixed;
  background: #333;
  color: #fff;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  max-width: 300px;
  z-index: 999999;
  display: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  pointer-events: none;
`
document.body.appendChild(tooltip)

let timer = null
let lastWord = ''

document.addEventListener('mousemove', (e) => {
    clearTimeout(timer)

    // 延迟 500ms 再翻译，避免频繁请求
    timer = setTimeout(() => {
        const word = getWordUnderCursor(e)
        if (!word || word === lastWord) return
        if (!/[a-zA-Z]/.test(word)) return  // 不是英文跳过

        lastWord = word
        translate(word, e.clientX, e.clientY)
    }, 500)
})

// 获取鼠标下的单词
function getWordUnderCursor(e) {
    const range = document.caretRangeFromPoint(e.clientX, e.clientY)
    if (!range) return null

    range.expand('word')
    const word = range.toString().trim()
    return word
}

// 调用谷歌翻译API
async function translate(text, x, y) {
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`
        const res = await fetch(url)
        const data = await res.json()
        const result = data[0][0][0]

        // 显示翻译结果
        showTooltip(result, x, y)
    } catch (err) {
        console.error('翻译失败:', err)
    }
}

// 显示悬浮框
function showTooltip(text, x, y) {
    tooltip.textContent = text
    tooltip.style.display = 'block'
    tooltip.style.left = `${x + 15}px`
    tooltip.style.top = `${y + 15}px`

    // 3秒后自动隐藏
    setTimeout(() => {
        tooltip.style.display = 'none'
        lastWord = ''
    }, 3000)
}

// 鼠标离开隐藏
document.addEventListener('mouseleave', () => {
    tooltip.style.display = 'none'
    lastWord = ''
})