/** 极简事件总线：跨组件通知（目前用于「未配置 AI」时唤起配置弹窗） */
type Handler = (payload?: any) => void

const map = new Map<string, Set<Handler>>()

export const bus = {
  on(event: string, fn: Handler) {
    if (!map.has(event)) map.set(event, new Set())
    map.get(event)!.add(fn)
    return () => map.get(event)?.delete(fn)
  },
  emit(event: string, payload?: any) {
    map.get(event)?.forEach((fn) => fn(payload))
  }
}
