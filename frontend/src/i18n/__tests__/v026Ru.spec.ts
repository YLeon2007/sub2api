import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import ru from '@/i18n/locales/ru'

const { t } = createI18n({ legacy: false, locale: 'ru', fallbackLocale: false, messages: { ru } }).global

describe('v0.2.26 explicit Russian copy', () => {
  it('describes the opt-in as off by default and preserves the distinction between requested and actual models', () => {
    expect(t('admin.channels.form.exposeResponseModel')).toBe('Показывать пользователям фактическую модель')
    expect(t('admin.channels.form.exposeResponseModelHint')).toBe('По умолчанию выключено. Если включить, в истории использования будут видны запрошенная и фактическая модели ответа. Промежуточные сопоставления моделей останутся скрытыми.')
    expect(t('usage.responseModel')).toBe('Фактическая модель ответа')
  })

  it.each([0, 1, 2, 5, 21])('renders the proxy account count %d with the real composer', (count) => {
    expect(t('admin.proxies.selectorAccountCount', count)).toBe(`Аккаунтов: ${count}`)
  })

  it('renders timestamps, billing units and admin column labels without an English fallback', () => {
    expect(t('admin.proxies.lastCheckedAt', { time: '12:30' })).toBe('Последняя проверка: 12:30')
    expect(t('usage.requestCountUnit')).toBe('запр.')
    expect(t('usage.accountCostShort')).toBe('Акк.')
    expect(t('usage.userCostShort')).toBe('Польз.')
    expect(t('admin.usage.username')).toBe('Имя пользователя')
    expect(t('admin.accounts.stats.totalUpstreamErrors')).toBe('Ошибки провайдера за 30 дней')
    expect(t('admin.riskControl.action.imageSafety')).toBe('Отказ системы безопасности генерации изображений')
  })
})
