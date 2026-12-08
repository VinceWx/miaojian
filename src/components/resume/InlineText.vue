<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string }>()

/**
 * 富文本归一化：
 * 编辑器（TipTap）产出的是 <p>/<ul> 这类块级结构，
 * 但简历里的正文是行内文本（后面可能紧跟链接或子列表）。
 * 直接把块级元素塞进行内 span 会触发浏览器的 block-in-inline 拆分，
 * 造成行高异常与分页偏差，所以这里统一拍平成行内内容。
 */
function normalize(html: string): string {
  const tpl = document.createElement('template')
  tpl.innerHTML = html ?? ''

  // 安全过滤
  tpl.content.querySelectorAll('script, style, iframe, object, embed, link').forEach((n) => n.remove())
  tpl.content.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      if (name.startsWith('on')) el.removeAttribute(attr.name)
      if ((name === 'href' || name === 'src') && attr.value.trim().toLowerCase().startsWith('javascript:')) {
        el.removeAttribute(attr.name)
      }
    }
  })

  // 段落 → 行内片段 + 换行
  tpl.content.querySelectorAll('p, div').forEach((el) => {
    const span = document.createElement('span')
    span.innerHTML = el.innerHTML
    el.replaceWith(span, document.createElement('br'))
  })

  // 列表项 → "• 内容" + 换行
  tpl.content.querySelectorAll('li').forEach((li) => {
    const span = document.createElement('span')
    span.innerHTML = `• ${li.innerHTML}`
    li.replaceWith(span, document.createElement('br'))
  })

  // 去掉 ul / ol 外壳
  tpl.content.querySelectorAll('ul, ol').forEach((el) => {
    el.replaceWith(...Array.from(el.childNodes))
  })

  // 去掉末尾多余换行
  let html2 = tpl.innerHTML
  html2 = html2.replace(/(?:<br\s*\/?>\s*)+$/i, '')
  return html2
}

const html = computed(() => normalize(props.text))
</script>

<template>
  <span class="r-content" v-html="html" />
</template>
