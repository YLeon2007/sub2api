import { describe, expect, it } from 'vitest'
import { ruOverrides } from '../locales/ru'

describe('Russian copy for OpenAI account settings in v0.2.29', () => {
  it('explains the custom relay exception without promising tariff promotion', () => {
    const billing = ruOverrides.admin.accounts.openai
    expect(billing.ignoreDefaultServiceTierDowngrade).toBe('Сохранять тариф Fast или Ultrafast при ответе default')
    expect(billing.ignoreDefaultServiceTierDowngradeDesc).toBe(
      'По умолчанию выключено и действует только для пользовательских адресов. Если посредник Codex всегда возвращает service_tier=default, сохраняется тариф Fast или Ultrafast исходящего запроса. Явное понижение до Flex учитывается. Тариф не повышается по ответу посредника. Для прямых запросов к OpenAI API всегда учитывается фактическое понижение тарифа.'
    )
    expect(billing.ignoreDefaultServiceTierDowngradeCustomBaseUrlHint).toBe(
      'Указан пользовательский базовый URL. Если за ним работает собственный или сторонний пул Codex, включите настройку, чтобы запросы Fast и Ultrafast не тарифицировались по стандартной ставке.'
    )
  })

  it('distinguishes the reset windows and their independent thresholds', () => {
    const reset = ruOverrides.admin.accounts.autoResetCredit
    expect([reset.condition5h, reset.condition7d]).toEqual(['Сброс по окну 5 ч', 'Сброс по окну 7 дней'])
    expect(reset.conditionRequired).toBe('Выберите хотя бы одно окно для автоматического сброса квоты.')
    expect(reset.thresholdHint).toBe(
      'Выбранные окна проверяются независимо. Допустимый порог от 0,1 % до 100 %. По умолчанию для обоих окон установлен порог 100 %.'
    )
  })
})
