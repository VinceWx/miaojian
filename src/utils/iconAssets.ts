/**
 * 项目内置的图标资源（从开源图标库收集到 src/assets/icons/）
 *  - general：Lucide（ISC 许可）
 *  - brand：Simple Icons（CC0 1.0）
 * 以 raw 方式内联，单文件产物也能离线使用。
 */

const general = import.meta.glob('../assets/icons/general/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>

const brand = import.meta.glob('../assets/icons/brand/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>

export interface AssetIcon {
  /** 形如 asset:general/github */
  key: string
  label: string
  group: 'general' | 'brand'
  svg: string
}

function toList(files: Record<string, string>, group: 'general' | 'brand'): AssetIcon[] {
  return Object.entries(files)
    .map(([path, svg]) => {
      const name = path.split('/').pop()!.replace(/\.svg$/, '')
      return { key: `asset:${group}/${name}`, label: name, group, svg }
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

export const ASSET_ICONS: AssetIcon[] = [...toList(general, 'general'), ...toList(brand, 'brand')]

export const ASSET_ICON_MAP = new Map(ASSET_ICONS.map((i) => [i.key, i]))
