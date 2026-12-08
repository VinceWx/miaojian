import logo32 from './logo-32.png'
import logo64 from './logo-64.png'
import logo128 from './logo-128.png'
import logo180 from './logo-180.png'
import logo256 from './logo-256.png'
import logo512 from './logo-512.png'

/** 站内 LOGO（构建时内联为 data URL，单文件产物也能离线显示） */
export const LOGO = {
  s32: logo32,
  s64: logo64,
  s128: logo128,
  s180: logo180,
  s256: logo256,
  s512: logo512
}

/** 运行时注入 favicon，避免单文件产物依赖外部 ico */
export function installFavicon() {
  if (typeof document === 'undefined') return
  const set = (rel: string, href: string, sizes?: string, type?: string) => {
    let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
    if (!link) {
      link = document.createElement('link')
      link.rel = rel
      document.head.appendChild(link)
    }
    link.href = href
    if (sizes) link.sizes = sizes
    if (type) link.type = type
  }
  set('icon', LOGO.s32, '32x32', 'image/png')
  set('apple-touch-icon', LOGO.s180, '180x180')
}
