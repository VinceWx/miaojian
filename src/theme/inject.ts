import type { ComputedRef, InjectionKey } from 'vue'
import type { ThemeOverrides } from '../types/resume'

/** 把当前主题注入简历渲染树，供子组件读取（列表符号等无法用 CSS 变量表达的值） */
export const THEME_KEY: InjectionKey<ComputedRef<Required<ThemeOverrides>>> = Symbol('r-theme')
