/**
 * 轻量级 Markdown 转 HTML 工具（兼容 marked.parse 调用签名）
 * 支持常用 Markdown 语法并保留原始 HTML 标签透传，用于落地页套餐说明渲染。
 */
export interface MarkdownParseOptions {
  breaks?: boolean
  gfm?: boolean
}

const escapeHtmlAttr = (value: string): string =>
  value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const renderInline = (text: string): string => {
  let result = text
  // 行内代码
  result = result.replace(/`([^`]+)`/g, '<code>$1</code>')
  // 链接 [text](url)
  result = result.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label, url) => {
    return `<a href="${escapeHtmlAttr(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
  })
  // 粗体 **text** 或 __text__
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  result = result.replace(/__([^_]+)__/g, '<strong>$1</strong>')
  // 删除线 ~~text~~
  result = result.replace(/~~([^~]+)~~/g, '<del>$1</del>')
  // 斜体 *text*
  result = result.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
  return result
}

export function parseMarkdown(source: string, options: MarkdownParseOptions = {}): string {
  if (!source || typeof source !== 'string') return ''
  const breaks = options.breaks !== false
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const htmlParts: string[] = []
  let inUl = false
  let inOl = false
  let paragraphLines: string[] = []

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return
    const joined = paragraphLines.map(renderInline).join(breaks ? '<br>' : ' ')
    htmlParts.push(`<p>${joined}</p>`)
    paragraphLines = []
  }

  const closeLists = () => {
    if (inUl) {
      htmlParts.push('</ul>')
      inUl = false
    }
    if (inOl) {
      htmlParts.push('</ol>')
      inOl = false
    }
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()

    if (!trimmed) {
      flushParagraph()
      closeLists()
      continue
    }

    // 块级原生 HTML 行直接透传
    if (/^<\/?(div|p|ul|ol|li|h[1-6]|table|thead|tbody|tr|td|th|hr|blockquote|section|br)\b/i.test(trimmed)) {
      flushParagraph()
      closeLists()
      htmlParts.push(trimmed)
      continue
    }

    // 分隔线
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph()
      closeLists()
      htmlParts.push('<hr>')
      continue
    }

    // 标题 # ~ ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      flushParagraph()
      closeLists()
      const level = headingMatch[1].length
      htmlParts.push(`<h${level}>${renderInline(headingMatch[2])}</h${level}>`)
      continue
    }

    // 无序列表
    const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/)
    if (ulMatch) {
      flushParagraph()
      if (inOl) {
        htmlParts.push('</ol>')
        inOl = false
      }
      if (!inUl) {
        htmlParts.push('<ul>')
        inUl = true
      }
      htmlParts.push(`<li>${renderInline(ulMatch[1])}</li>`)
      continue
    }

    // 有序列表
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/)
    if (olMatch) {
      flushParagraph()
      if (inUl) {
        htmlParts.push('</ul>')
        inUl = false
      }
      if (!inOl) {
        htmlParts.push('<ol>')
        inOl = true
      }
      htmlParts.push(`<li>${renderInline(olMatch[1])}</li>`)
      continue
    }

    // 引用块
    const quoteMatch = trimmed.match(/^>\s?(.*)$/)
    if (quoteMatch) {
      flushParagraph()
      closeLists()
      htmlParts.push(`<blockquote><p>${renderInline(quoteMatch[1])}</p></blockquote>`)
      continue
    }

    closeLists()
    paragraphLines.push(trimmed)
  }

  flushParagraph()
  closeLists()

  return htmlParts.join('\n')
}

export const marked = {
  parse: parseMarkdown
}
