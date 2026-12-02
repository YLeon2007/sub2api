import type { ProxyQualityCheckItem } from '@/types'

const isRussian = (locale: string) => locale.toLowerCase().split(/[-_]/)[0] === 'ru'

// Match the producer's complete summary, including on rows loaded from the cache.
// Keep stored/API text intact so other locales and operator text are unaffected.
export function localizeProxyQualitySummary(summary: string, locale: string): string {
  if (!isRussian(locale)) return summary
  const match = /^通过 (\d+) 项，告警 (\d+) 项，失败 (\d+) 项，挑战 (\d+) 项$/.exec(summary)
  if (!match || match[0] !== summary) return summary
  const [, passed, warn, failed, challenge] = match
  return `Пройдено: ${passed}, предупреждений: ${warn}, ошибок: ${failed}, проверок доступа: ${challenge}`
}

const targetErrorPrefixes = [
  ['构建请求失败: ', 'Не удалось создать запрос: '],
  ['请求失败: ', 'Запрос не выполнен: '],
  ['读取响应失败: ', 'Не удалось прочитать ответ: ']
] as const

// Matches proxyQualityTargets on the server. Other targets keep their own messages.
const builtInTargets = new Set(['openai', 'anthropic', 'gemini', 'grok'])

export function localizeProxyQualityMessage(item: ProxyQualityCheckItem, locale: string): string {
  const { target, status, http_status: code } = item
  const message = item.message ?? ''
  if (!isRussian(locale)) return message

  if (target === 'base_connectivity') {
    if (status === 'pass' && message === '代理出口连通正常') return 'Прокси доступен'
    if (status === 'fail' && message === '代理探测服务未配置') return 'Служба проверки прокси не настроена'
    return message // The remaining base failure message is the raw probe error.
  }
  if (target === 'http_client') {
    const prefix = '创建检测客户端失败: '
    return status === 'fail' && message.startsWith(prefix)
      ? `Не удалось создать клиент проверки: ${message.slice(prefix.length)}`
      : message
  }
  if (!builtInTargets.has(target)) return message

  if (status === 'challenge' && message === '命中 Cloudflare challenge') return 'Cloudflare запросил проверку доступа'
  if (status === 'warn' && code === 429 && message === '目标返回 429，可能存在频控') {
    return 'Цель вернула HTTP 429: возможно, действует ограничение частоты запросов'
  }
  if (status === 'pass' && typeof code === 'number' && message === `HTTP ${code}（目标可达）`) {
    return `HTTP ${code} (цель доступна)`
  }
  if (status === 'fail') {
    if (typeof code === 'number' && message === `非预期状态码: ${code}`) return `Неожиданный код состояния: ${code}`
    for (const [prefix, translation] of targetErrorPrefixes) {
      if (message.startsWith(prefix)) return translation + message.slice(prefix.length)
    }
  }
  return message
}
