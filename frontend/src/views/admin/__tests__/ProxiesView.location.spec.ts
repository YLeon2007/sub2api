import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { flushPromises, shallowMount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import en from '@/i18n/locales/en'
import ru from '@/i18n/locales/ru'
import zh from '@/i18n/locales/zh'
import type { Proxy, ProxyQualityCheckItem } from '@/types'
import ProxiesView from '../ProxiesView.vue'

const { list, getAllWithCount, testProxy, checkProxyQuality, showError, showSuccess } = vi.hoisted(() => ({
  list: vi.fn(), getAllWithCount: vi.fn(), testProxy: vi.fn(), checkProxyQuality: vi.fn(),
  showError: vi.fn(), showSuccess: vi.fn()
}))
vi.mock('@/api/admin', () => ({ adminAPI: { proxies: { list, getAllWithCount, testProxy, checkProxyQuality } } }))
vi.mock('@/stores/app', () => ({ useAppStore: () => ({ showError, showSuccess }) }))

const legacySK = { id: 1, country: '斯洛伐克', city: '布拉迪斯拉发', country_code: 'SK', ip_address: '192.0.2.10' }
const legacyUS = { id: 2, country: '美国', city: '纽约市', country_code: 'US', ip_address: '198.51.100.20' }
const legacyRows = [legacySK, legacyUS]
const newResult = { success: true, latency_ms: 42, country: 'United States', country_code: 'US', city: 'New York', ip_address: '203.0.113.30' }

const i18n = createI18n({ legacy: false, locale: 'ru', messages: { en, ru, zh } })
const mountView = () => shallowMount(ProxiesView, {
  global: {
    plugins: [i18n],
    stubs: {
      AppLayout: { template: '<div><slot /></div>' },
      TablePageLayout: { template: '<div><slot name="table" /></div>' },
      DataTable: {
        inheritAttrs: false,
        props: ['data'],
        template: `<div v-for="row in data" :key="row.id">
          <div :data-location="row.id"><slot name="cell-location" :row="row" /></div>
          <div :data-latency="row.id"><slot name="cell-latency" :row="row" /></div>
          <div :data-actions="row.id"><slot name="cell-actions" :row="row" /></div>
        </div>`
      },
      BaseDialog: { inheritAttrs: false, props: ['show', 'title'], template: '<section v-if="show" :aria-label="title"><slot /></section>' }
    }
  }
})
let wrapper: ReturnType<typeof mountView>
const location = (id: number) => wrapper.get(`[data-location="${id}"]`)
const locationLabel = (id: number) => location(id).get('span').text()
const clickAction = async (id: number, key: 'testConnection' | 'qualityCheck') => {
  const button = wrapper.get(`[data-actions="${id}"]`).findAll('button')
    .find(button => button.text() === i18n.global.t(`admin.proxies.${key}`))
  expect(button).toBeDefined()
  await button!.trigger('click')
  await flushPromises()
}

const giveRows = (rows: Array<Partial<Proxy> & { id: number }>) => {
  list.mockResolvedValue({
    items: rows.map(row => ({ name: `fixture-${row.id}`, protocol: 'http', host: '192.0.2.90', port: 8080, status: 'active', ...row })),
    total: rows.length, pages: 1
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  i18n.global.locale.value = 'ru'
  giveRows(legacyRows)
  getAllWithCount.mockResolvedValue([])
})
afterEach(() => {
  wrapper?.unmount()
  vi.unstubAllGlobals()
})

describe('proxy location display', () => {
  it('localizes existing Chinese rows without a fresh check or changing IPs or flags', async () => {
    wrapper = mountView()
    await flushPromises()
    for (const [row, label, alt] of [
      [legacySK, 'Словакия · Братислава', 'Словакия'],
      [legacyUS, 'США · Нью-Йорк', 'США']
    ] as const) {
      expect(location(row.id).get('.font-mono').text()).toBe(row.ip_address)
      const flag = location(row.id).get('img')
      expect(flag.attributes('src')).toMatch(new RegExp(`/flags/4x3/${row.country_code.toLowerCase()}\\.svg$`))
      expect(locationLabel(row.id)).toBe(label)
      expect(flag.attributes('alt')).toBe(alt)
    }
    i18n.global.locale.value = 'en'
    await nextTick()
    expect(locationLabel(1)).toBe('斯洛伐克 · 布拉迪斯拉发')
    expect(locationLabel(2)).toBe('美国 · 纽约市')
    expect(location(2).get('img').attributes('alt')).toBe('美国')
    i18n.global.locale.value = 'zh'
    await nextTick()
    expect(locationLabel(2)).toBe('美国 · 纽约市')
    expect(list).toHaveBeenCalledTimes(1)
    expect(testProxy).not.toHaveBeenCalled()
    expect(checkProxyQuality).not.toHaveBeenCalled()
  })

  it('uses the country code generally and preserves unknown or mismatched provider names', async () => {
    giveRows([
      { id: 1, country_code: 'de', country: 'Germany', city: '供应商原名' },
      { id: 2, country_code: 'US', country: 'United States', city: '布拉迪斯拉发' },
      { id: 3, country_code: 'ZZ', country: 'Provider country', city: 'Provider city' },
      { id: 4, ip_address: '203.0.113.40' },
      { id: 5, country_code: 'CA', ip_address: '203.0.113.50' },
      { id: 6, country: '斯洛伐克', city: '布拉迪斯拉发' },
      { id: 7, country_code: 'XX', country: 'Unknown code label' }
    ])
    wrapper = mountView()
    await flushPromises()
    expect(locationLabel(1)).toBe('Германия · 供应商原名')
    expect(locationLabel(2)).toBe('США · 布拉迪斯拉发')
    expect(locationLabel(3)).toBe('Provider country · Provider city')
    expect(locationLabel(4)).toBe('-')
    expect(location(4).get('.font-mono').text()).toBe('203.0.113.40')
    expect(location(4).find('img').exists()).toBe(false)
    expect(locationLabel(5)).toBe('Канада')
    expect(locationLabel(6)).toBe('斯洛伐克 · 布拉迪斯拉发')
    expect(locationLabel(7)).toBe('Unknown code label')
  })

  it('falls back to provider country text when Intl.DisplayNames is unavailable', async () => {
    vi.stubGlobal('Intl', Object.create(Intl, { DisplayNames: { value: undefined } }))
    wrapper = mountView()
    await flushPromises()
    expect(locationLabel(1)).toBe('斯洛伐克 · Братислава')
    expect(location(1).get('img').attributes('alt')).toBe('斯洛伐克')
  })

  it('localizes new test results and keeps success notifications and EN/ZH rendering', async () => {
    testProxy.mockResolvedValueOnce(newResult).mockResolvedValueOnce({
      ...newResult, country: 'Германия', country_code: 'DE', city: 'Берлин'
    })
    wrapper = mountView()
    await flushPromises()
    await clickAction(2, 'testConnection')
    expect(testProxy).toHaveBeenCalledWith(2)
    expect(locationLabel(2)).toBe('США · Нью-Йорк')
    expect(location(2).get('.font-mono').text()).toBe(newResult.ip_address)
    expect(showSuccess).toHaveBeenCalledWith(i18n.global.t('admin.proxies.proxyWorkingWithLatency', { latency: 42 }))
    expect(showError).not.toHaveBeenCalled()
    await clickAction(1, 'testConnection')
    expect(locationLabel(1)).toBe('Германия · Берлин')
    i18n.global.locale.value = 'en'
    await nextTick()
    expect(locationLabel(2)).toBe('United States · New York')
    expect(locationLabel(1)).toBe('Германия · Берлин') // last provider name, without a new probe
    i18n.global.locale.value = 'zh'
    await nextTick()
    expect(locationLabel(2)).toBe('美国 · 纽约市')
    expect(testProxy).toHaveBeenCalledTimes(2)
  })

  it('localizes a quality report and its table update without changing the exit IP or toast', async () => {
    checkProxyQuality.mockResolvedValue({
      proxy_id: 1, country: '美国', country_code: 'US', city: '纽约市', exit_ip: '203.0.113.31',
      score: 100, grade: 'A', summary: 'Fixture result', base_latency_ms: 42,
      passed_count: 1, warn_count: 0, failed_count: 0, challenge_count: 0, checked_at: 1700000000,
      items: [{ target: 'base_connectivity', status: 'pass' }]
    })
    wrapper = mountView()
    await flushPromises()
    await clickAction(1, 'qualityCheck')
    expect(checkProxyQuality).toHaveBeenCalledWith(1)
    const dialog = wrapper.get(`section[aria-label="${i18n.global.t('admin.proxies.qualityReportTitle')}"]`)
    expect(dialog.text()).toContain('Выходной IP: 203.0.113.31')
    expect(dialog.text()).toContain('Регион выхода: США')
    expect(locationLabel(1)).toBe('США · Нью-Йорк')
    expect(location(1).get('.font-mono').text()).toBe('203.0.113.31')
    expect(location(1).get('img').attributes('src')).toMatch(/\/flags\/4x3\/us\.svg$/)
    expect(showSuccess).toHaveBeenCalledWith('Проверка качества завершена: оценка 100 (A)')
    expect(showError).not.toHaveBeenCalled()
  })

  it('translates a cached quality tooltip only on display, preserving noncanonical text', async () => {
    const summary = '通过 2 项，告警 1 项，失败 0 项，挑战 1 项'
    const custom = `${summary}（自定义）`
    giveRows([
      { id: 1, latency_status: 'failed', latency_message: summary, quality_checked: 1700000000, quality_status: 'challenge', quality_grade: 'C', quality_score: 60, quality_summary: summary },
      { id: 2, latency_status: 'failed', latency_message: summary, quality_checked: 1700000000, quality_summary: custom }
    ])
    wrapper = mountView()
    await flushPromises()
    const titles = (id: number) => wrapper.get(`[data-latency="${id}"]`).findAll('[title]').map(node => node.attributes('title'))
    const translated = 'Пройдено: 2, предупреждений: 1, ошибок: 0, проверок доступа: 1'
    expect(titles(2)).toEqual([summary, custom])
    expect(titles(1)).toEqual([translated, translated])
    expect(wrapper.get('[data-latency="1"]').text()).toContain('C/60')
    for (const locale of ['en', 'zh'] as const) {
      i18n.global.locale.value = locale
      await nextTick()
      expect(titles(1)).toEqual([summary, summary])
      expect(titles(2)).toEqual([summary, custom])
    }
    expect(list).toHaveBeenCalledTimes(1)
    expect(testProxy).not.toHaveBeenCalled()
    expect(checkProxyQuality).not.toHaveBeenCalled()
  })

  const item = (target: string, status: ProxyQualityCheckItem['status'], message: string, fields: Partial<ProxyQualityCheckItem> = {}) =>
    ({ target, status, message, ...fields })

  // Producer formats from CheckProxyQuality / runProxyQualityTarget in admin_proxy.go.
  it.each([
    {
      counts: [2, 1, 1, 1], summary: '通过 2 项，告警 1 项，失败 1 项，挑战 1 项',
      items: [
        item('base_connectivity', 'pass', '代理出口连通正常'),
        item('openai', 'pass', 'HTTP 401（目标可达）', { http_status: 401, latency_ms: 42 }),
        item('anthropic', 'fail', '请求失败: 上游诊断  429'),
        item('gemini', 'warn', '目标返回 429，可能存在频控', { http_status: 429 }),
        item('grok', 'challenge', '命中 Cloudflare challenge', { http_status: 403, cf_ray: 'fixture-ray' })
      ],
      messages: [
        'Прокси доступен', 'HTTP 401 (цель доступна)', 'Запрос не выполнен: 上游诊断  429',
        'Цель вернула HTTP 429: возможно, действует ограничение частоты запросов', 'Cloudflare запросил проверку доступа'
      ]
    },
    {
      counts: [2, 0, 3, 0], summary: '通过 2 项，告警 0 项，失败 3 项，挑战 0 项',
      items: [
        item('base_connectivity', 'pass', '代理出口连通正常'),
        item('openai', 'fail', '构建请求失败: fixture %7Babc%7D'),
        item('anthropic', 'fail', '读取响应失败: unexpected EOF', { http_status: 200 }),
        item('gemini', 'pass', 'HTTP 200', { http_status: 200 }),
        item('grok', 'fail', '非预期状态码: 503', { http_status: 503 })
      ],
      messages: [
        'Прокси доступен', 'Не удалось создать запрос: fixture %7Babc%7D', 'Не удалось прочитать ответ: unexpected EOF',
        'HTTP 200', 'Неожиданный код состояния: 503'
      ]
    },
    {
      counts: [0, 0, 1, 0], summary: '通过 0 项，告警 0 项，失败 1 项，挑战 0 项',
      items: [item('base_connectivity', 'fail', '代理探测服务未配置')], messages: ['Служба проверки прокси не настроена']
    },
    {
      counts: [1, 0, 1, 0], summary: '通过 1 项，告警 0 项，失败 1 项，挑战 0 项',
      items: [item('base_connectivity', 'pass', '代理出口连通正常'), item('http_client', 'fail', '创建检测客户端失败: fixture 42')],
      messages: ['Прокси доступен', 'Не удалось создать клиент проверки: fixture 42']
    },
    {
      counts: [0, 0, 2, 0], summary: '自定义摘要 42',
      items: [item('base_connectivity', 'fail', '请求失败: диагностика провайдера'), item('fixture-extension', 'fail', '请求失败: 自定义')],
      messages: ['请求失败: диагностика провайдера', '请求失败: 自定义']
    }
  ])('renders the original report fields with RU-only display copy ($summary)', async ({ counts, summary, items, messages }) => {
    const [passed, warn, failed, challenge] = counts
    const expectedSummary = summary.startsWith('通过')
      ? `Пройдено: ${passed}, предупреждений: ${warn}, ошибок: ${failed}, проверок доступа: ${challenge}`
      : summary
    const result = Object.freeze({
      proxy_id: 1, score: 60, grade: 'C', summary, checked_at: 1700000000,
      passed_count: passed, warn_count: warn, failed_count: failed, challenge_count: challenge,
      items: Object.freeze(items.map(entry => Object.freeze(entry)))
    })
    checkProxyQuality.mockResolvedValue(result)
    wrapper = mountView()
    await flushPromises()
    await clickAction(1, 'qualityCheck')
    const dialog = () => wrapper.get(`section[aria-label="${i18n.global.t('admin.proxies.qualityReportTitle')}"]`)
    const titles = () => wrapper.get('[data-latency="1"]').findAll('[title]').map(node => node.attributes('title'))
    const failedBase = items.find(entry => entry.target === 'base_connectivity')?.status === 'fail'
    const tableTitles = (value: string) => failedBase ? [value, value] : [value]
    const renderedRows = () => dialog().findAll('tbody tr')
    const renderedMessages = () => renderedRows().map(row => row.get('td:last-child span').element.textContent)
    expect(renderedMessages()).toEqual(messages)
    expect(titles()).toEqual(tableTitles(expectedSummary))
    expect(dialog().text()).toContain(expectedSummary)
    for (const [index, entry] of items.entries()) {
      const cells = renderedRows()[index].findAll('td')
      const statusLabel = { pass: 'Pass', warn: 'Warn', fail: 'Fail', challenge: 'Challenge' }[entry.status]
      expect(cells[1].text()).toBe(i18n.global.t(`admin.proxies.qualityStatus${statusLabel}`))
      expect(cells[2].text()).toBe(String(entry.http_status ?? '-'))
      expect(cells[3].text()).toBe(entry.latency_ms === undefined ? '-' : `${entry.latency_ms}ms`)
      if (entry.cf_ray) expect(cells[4].text()).toContain(`(cf-ray: ${entry.cf_ray})`)
    }
    for (const locale of ['en', 'zh'] as const) {
      i18n.global.locale.value = locale
      await nextTick()
      expect(renderedMessages()).toEqual(items.map(entry => entry.message))
      expect(titles()).toEqual(tableTitles(summary))
      expect(dialog().text()).toContain(summary)
    }
    expect(testProxy).not.toHaveBeenCalled()
    expect(checkProxyQuality).toHaveBeenCalledTimes(1)
  })
})
