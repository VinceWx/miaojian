/**
 * 行内标记工具
 *
 * 历史数据使用 mini-markdown（**加粗** / `代码` / [文字](url)），
 * 现在正文统一存富文本 HTML，这里负责把旧数据迁移过来。
 */

/** mini-markdown → HTML（已经是 HTML 的原样返回） */
export function mdToHtml(raw: string): string {
  const src = raw ?? ''
  if (!src) return ''
  if (/^\s*<(p|div|span|strong|em|u|a|ul|ol|br|img)\b/i.test(src)) return src
  const esc = src.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return esc
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<span class="r-code">$1</span>')
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      '<a class="r-link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    )
}

/** HTML → 纯文本 */
export function htmlToPlain(html: string): string {
  if (!html) return ''
  if (!/</.test(html)) return html
  const div = document.createElement('div')
  div.innerHTML = html
  return (div.textContent ?? '').replace(/\u00a0/g, ' ').trim()
}
