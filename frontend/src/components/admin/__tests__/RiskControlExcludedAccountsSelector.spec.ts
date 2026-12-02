import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import RiskControlExcludedAccountsSelector from '../RiskControlExcludedAccountsSelector.vue'
import type { ContentModerationExcludedAccount } from '@/api/admin/riskControl'
import en from '@/i18n/locales/en'
import ru from '@/i18n/locales/ru'
import zh from '@/i18n/locales/zh'

const { searchAccounts, showError } = vi.hoisted(() => ({
  searchAccounts: vi.fn(),
  showError: vi.fn(),
}))

vi.mock('@/api/admin', () => ({
  adminAPI: {
    riskControl: {
      searchAccounts,
    },
  },
}))

vi.mock('@/stores/app', () => ({
  useAppStore: () => ({
    showError,
  }),
}))

function localI18n(locale = 'en') {
  return createI18n({ legacy: false, locale, messages: { en, zh, ru, 'ru-RU': ru } })
}

describe('RiskControlExcludedAccountsSelector', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    searchAccounts.mockReset()
    showError.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('disables search input when selected groups mode has no checked groups', () => {
    const wrapper = mount(RiskControlExcludedAccountsSelector, {
      props: {
        modelValue: [],
        allGroups: false,
        groupIds: [],
      },
      global: {
        plugins: [localI18n()],
        stubs: { Icon: true },
      },
    })

    const input = wrapper.get('[data-test="excluded-account-search"]')
    expect((input.element as HTMLInputElement).disabled).toBe(true)
    expect(input.attributes('placeholder')).toBe(
      en.admin.riskControl.excludedAccounts.selectGroupFirst
    )
    expect(input.attributes('aria-label')).toBe(en.admin.riskControl.excludedAccounts.selectGroupFirst)
    wrapper.unmount()
  })

  it('searches across selected anthropic and openai groups and adds OAuth or API Key accounts', async () => {
    const candidates: ContentModerationExcludedAccount[] = [
      { id: 12, name: 'Claude-OAuth-Pro', platform: 'anthropic', type: 'oauth' },
      { id: 35, name: 'OpenAI-Key-Enterprise', platform: 'openai', type: 'apikey' },
    ]
    searchAccounts.mockResolvedValue(candidates)

    let currentModel: ContentModerationExcludedAccount[] = []
    const wrapper = mount(RiskControlExcludedAccountsSelector, {
      props: {
        modelValue: currentModel,
        allGroups: false,
        groupIds: [3, 8, 9],
        'onUpdate:modelValue': (val: ContentModerationExcludedAccount[]) => {
          currentModel = val
          void wrapper.setProps({ modelValue: val })
        },
      },
      global: {
        plugins: [localI18n()],
        stubs: { Icon: true },
      },
    })

    const input = wrapper.get('[data-test="excluded-account-search"]')
    await input.setValue('pro')
    vi.advanceTimersByTime(300)
    await flushPromises()

    expect(searchAccounts).toHaveBeenCalledWith({
      search: 'pro',
      all_groups: false,
      group_ids: [3, 8, 9],
      limit: 20,
    })

    const option12 = wrapper.get('[data-test="excluded-account-option-12"]')
    expect(option12.text()).toContain('Claude-OAuth-Pro')
    expect(option12.text()).toContain('OAuth')
    await option12.trigger('click')
    await flushPromises()

    expect(currentModel).toEqual([candidates[0]])
    expect(wrapper.get('[data-test="excluded-account-chip-12"]').text()).toContain('Claude-OAuth-Pro')

    const option35 = wrapper.get('[data-test="excluded-account-option-35"]')
    expect(option35.text()).toContain('API Key')
    await option35.trigger('click')
    await flushPromises()

    expect(currentModel).toHaveLength(2)

    await wrapper.get('[data-test="excluded-account-remove-12"]').trigger('click')
    await flushPromises()
    expect(currentModel).toEqual([candidates[1]])

    await wrapper.get('[data-test="excluded-accounts-clear"]').trigger('click')
    await flushPromises()
    expect(currentModel).toEqual([])
    wrapper.unmount()
  })

  it.each(['resolved', 'rejected'] as const)(
    'ignores a %s obsolete account search while the new query is debouncing',
    async (outcome) => {
      const obsolete = { id: 12, name: 'Old account', platform: 'anthropic', type: 'oauth' }
      const latest = { id: 35, name: 'New account', platform: 'openai', type: 'apikey' }
      let resolveFirst!: (items: ContentModerationExcludedAccount[]) => void
      let rejectFirst!: (error: Error) => void
      searchAccounts.mockReturnValueOnce(new Promise((resolve, reject) => {
        resolveFirst = resolve
        rejectFirst = reject
      })).mockResolvedValueOnce([latest])
      const wrapper = mount(RiskControlExcludedAccountsSelector, {
        props: { modelValue: [], allGroups: true, groupIds: [] },
        global: { plugins: [localI18n()], stubs: { Icon: true } },
      })
      try {
        const input = wrapper.get('[data-test="excluded-account-search"]')
        await input.trigger('focus')
        await input.setValue('new')
        if (outcome === 'resolved') resolveFirst([obsolete])
        else rejectFirst(new Error('Obsolete search error'))
        await flushPromises()

        expect(searchAccounts).toHaveBeenCalledTimes(1)
        expect(showError).not.toHaveBeenCalled()
        expect(wrapper.get('[data-test="excluded-account-dropdown"]').text()).toBe(en.common.loading)

        vi.advanceTimersByTime(250)
        await flushPromises()
        expect(searchAccounts).toHaveBeenLastCalledWith({ search: 'new', all_groups: true, group_ids: undefined, limit: 20 })
        expect(wrapper.get('[data-test="excluded-account-option-35"]').text()).toContain(latest.name)
        expect(wrapper.find('[data-test="excluded-account-option-12"]').exists()).toBe(false)
      } finally {
        wrapper.unmount()
      }
    }
  )

  it.each([
    ['en', 'API Key', 'Setup Token', 'future_type'],
    ['zh', 'API Key', 'Setup Token', 'future_type'],
    ['ru-RU', 'API-ключ', 'Токен настройки', 'Неизвестно'],
  ])('localizes account badges in %s without changing selected records', async (locale, apiKey, setupToken, unknown) => {
    const records: ContentModerationExcludedAccount[] = [
      { id: 1, name: 'Custom key', platform: 'openai', type: 'apikey' },
      { id: 2, name: 'Custom token', platform: 'anthropic', type: 'setup-token' },
      { id: 3, name: 'Custom account', platform: 'future_provider', type: 'future_type' },
      { id: 4, name: 'Alias key', platform: 'openai', type: 'api_key' },
    ]
    searchAccounts.mockResolvedValue(records)
    const wrapper = mount(RiskControlExcludedAccountsSelector, {
      props: { modelValue: records.slice(0, 3), allGroups: true, groupIds: [] },
      global: { plugins: [localI18n(locale)], stubs: { Icon: true } },
    })
    try {
      const i18n = { en, zh, 'ru-RU': ru }[locale as 'en' | 'zh' | 'ru-RU']
      expect(wrapper.get('[data-test="excluded-account-search"]').attributes('aria-label'))
        .toBe(i18n.admin.riskControl.excludedAccounts.searchPlaceholder)
      expect(wrapper.get('[data-test="excluded-account-remove-1"]').attributes('aria-label'))
        .toBe(`${i18n.common.remove}: #1 Custom key`)
      await wrapper.get('[data-test="excluded-account-search"]').trigger('focus')
      await flushPromises()

      for (const [id, label] of [[1, apiKey], [2, setupToken], [3, unknown]] as const) {
        for (const surface of ['chip', 'option']) {
          const record = records[id - 1]
          const text = wrapper.get(`[data-test="excluded-account-${surface}-${id}"]`).text()
          expect(text).toContain(record.name)
          expect(text).toContain(record.platform)
          expect(text).toContain(label)
        }
      }
      if (locale === 'ru-RU') expect(wrapper.text()).not.toContain('future_type')
      const option = wrapper.get('[data-test="excluded-account-option-4"]')
      expect(option.text()).toContain(apiKey)
      await option.trigger('click')
      expect(wrapper.emitted('update:modelValue')).toEqual([[records]])
    } finally {
      wrapper.unmount()
    }
  })

  it.each(['en', 'zh', 'ru-RU'])('uses the selector composer for a failed search in %s', async (locale) => {
    const i18n = localI18n(locale)
    const error = { message: 'Backend search diagnostic' }
    searchAccounts.mockRejectedValueOnce(error)
    const wrapper = mount(RiskControlExcludedAccountsSelector, {
      props: { modelValue: [], allGroups: true, groupIds: [] },
      global: { plugins: [i18n], stubs: { Icon: true } },
    })
    try {
      await wrapper.get('[data-test="excluded-account-search"]').trigger('focus')
      await flushPromises()
      expect(showError).toHaveBeenCalledTimes(1)
      expect(showError).toHaveBeenCalledWith(
        locale === 'ru-RU'
          ? i18n.global.t('admin.riskControl.excludedAccounts.searchFailed')
          : error.message
      )
    } finally {
      wrapper.unmount()
    }
  })
})
