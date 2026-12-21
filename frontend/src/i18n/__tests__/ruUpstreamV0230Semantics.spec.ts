import { describe, expect, it } from 'vitest'
import { ruOverrides } from '../locales/ru'

describe('Russian interface for Sub2API 0.2.30', () => {
  it('distinguishes the account override from channel and global defaults', () => {
    const a = ruOverrides.admin.accounts.openai
    const c = ruOverrides.admin.channels.form
    expect(a.codexVideoReadBridgeDesc).toContain('непотоковых запросов к /v1/responses')
    expect(a.codexVideoReadBridgeDesc).toContain('приоритет над настройками канала и общими настройками')
    expect(a.codexVideoReadBridgeEnabledDesc).toContain('даже если по умолчанию')
    expect(a.codexVideoReadBridgeDisabledDesc).toContain('для этого аккаунта')
    expect(a.codexVideoReadBridgeInherit).toBe('Сбросить настройку аккаунта')
    expect(a.codexVideoReadBridgeDesc).toContain('для OAuth действуют настройки канала или сервера')
    expect(c.codexVideoReadBridgeHint).toContain('прямого подключения к OpenAI через OAuth')
    expect(c.codexVideoReadBridgeHint).toContain('/v1/files')
    expect(c.codexVideoReadBridgeInherit).toBe('По настройкам сервера')
    expect([c.codexVideoReadBridgeEnabled, c.codexVideoReadBridgeDisabled]).toEqual(['Включить', 'Выключить'])
  })

  it('identifies the Grok Build CLI gateway in Russian', () => {
    expect(ruOverrides.admin.accounts.grokCustomBaseUrl.presets.cli).toBe('Шлюз Grok Build CLI')
  })

  it('uses a neutral page title regardless of payment outcome', () => {
    expect(ruOverrides.payment.result.title).toBe('Результат оплаты')
    expect(ruOverrides.payment.result.title).not.toBe(ruOverrides.payment.result.success)
  })
})
