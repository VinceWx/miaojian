<script setup lang="ts">
import { computed, inject } from 'vue'
import type { Atom } from '../../types/resume'
import { THEME_KEY } from '../../theme/inject'
import InlineText from './InlineText.vue'
import ChipView from './ChipView.vue'
import IconView from './IconView.vue'

const props = withDefaults(
  defineProps<{
    atom: Atom
    /** 该 atom 是否被渲染在父级 li 内部（此时缩进由父级提供） */
    inParent?: boolean
    /** whole：连同子项一起渲染；own：只渲染自身文本（用于超高拆分与测量） */
    mode?: 'whole' | 'own'
    /** 交互态：当前高亮的 atom id */
    activeAtomId?: string | null
    /** 交互态：是否可点击 */
    interactive?: boolean
  }>(),
  { inParent: false, mode: 'whole', activeAtomId: null, interactive: false }
)

const emit = defineEmits<{ (e: 'select', atom: Atom): void }>()

const showChildren = computed(() => props.mode === 'whole' && !!props.atom.childrenAtoms?.length)

const wrapStyle = computed(() => ({
  paddingTop: `calc(var(--r-gap, 1) * ${props.atom.marginTop}px)`,
  paddingBottom: `calc(var(--r-gap, 1) * ${props.atom.marginBottom}px)`,
  paddingLeft: `${props.inParent ? 0 : props.atom.indent}px`
}))

const isActive = computed(() => props.activeAtomId === props.atom.id)

const theme = inject(THEME_KEY, null)
const bullet = computed(() => {
  const lv = props.atom.level ?? 1
  const t = theme?.value
  if (lv === 1) return t?.bulletLevel1 ?? '•'
  if (lv === 2) return t?.bulletLevel2 ?? '○'
  return t?.bulletLevel3 ?? '-'
})

function onClick(ev: MouseEvent) {
  if (!props.interactive) return
  ev.stopPropagation()
  emit('select', props.atom)
}
</script>

<template>
  <div
    class="r-atom"
    :class="{ 'is-active': isActive }"
    :data-atom-id="atom.id"
    :style="wrapStyle"
    @click="onClick"
  >
    <!-- 简历头部：红色大标题 + 信息行 -->
    <template v-if="atom.kind === 'resumeHeader'">
      <div class="r-main-title">{{ atom.text }}</div>
      <div v-for="row in atom.rows ?? []" :key="row.id" class="r-info-row">
        <IconView :icon="row.icon" />
        <a v-if="row.link" :href="row.link.url" target="_blank" rel="noopener noreferrer">{{ row.link.text }}</a>
        <span v-if="row.text" class="r-info-text">{{ row.text }}</span>
      </div>
    </template>

    <!-- 章节标题 -->
    <div v-else-if="atom.kind === 'sectionTitle'" class="r-section-title">{{ atom.text }}</div>

    <!-- 经历条目头部 -->
    <div v-else-if="atom.kind === 'expHeader'" class="r-exp-header">
      <ChipView :chips="atom.chips ?? []" />
    </div>

    <!-- 蓝边小标题块 -->
    <div v-else-if="atom.kind === 'blockTitle'" class="r-block-title">
      <InlineText :text="atom.text" />
      <a
        v-if="atom.link"
        class="r-link"
        :href="atom.link.url"
        target="_blank"
        rel="noopener noreferrer"
        >{{ atom.link.text }}</a
      >
    </div>

    <!-- 独立段落 -->
    <p v-else-if="atom.kind === 'paragraph'" class="r-para">
      <InlineText :text="atom.text" />
    </p>

    <!-- 列表项 -->
    <ul v-else class="r-ul" :class="`lv${atom.level ?? 1}`">
      <li>
        <span class="r-bullet">{{ bullet }}</span>
        <InlineText :text="atom.text" />
        <template v-if="showChildren">
          <AtomView
            v-for="child in atom.childrenAtoms"
            :key="child.id"
            :atom="child"
            :in-parent="true"
            mode="whole"
            :active-atom-id="activeAtomId"
            :interactive="interactive"
            @select="emit('select', $event)"
          />
        </template>
      </li>
    </ul>
  </div>
</template>
