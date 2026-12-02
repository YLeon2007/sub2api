import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { flushPromises, shallowMount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import en from '@/i18n/locales/en'
import ru from '@/i18n/locales/ru'
import zh from '@/i18n/locales/zh'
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

const giveRows = (rows: Array<Partial<typeof legacySK> & { id: number }>) => {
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
    testProxy.mockResolvedValue(newResult)
    wrapper = mountView()
    await flushPromises()
    await clickAction(2, 'testConnection')
    expect(testProxy).toHaveBeenCalledWith(2)
    expect(locationLabel(2)).toBe('США · Нью-Йорк')
    expect(location(2).get('.font-mono').text()).toBe(newResult.ip_address)
    expect(showSuccess).toHaveBeenCalledWith(i18n.global.t('admin.proxies.proxyWorkingWithLatency', { latency: 42 }))
    expect(showError).not.toHaveBeenCalled()
    i18n.global.locale.value = 'en'
    await nextTick()
    expect(locationLabel(2)).toBe('United States · New York')
    i18n.global.locale.value = 'zh'
    await nextTick()
    expect(locationLabel(2)).toBe('美国 · 纽约市')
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
})
