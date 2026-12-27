import { describe, expect, it } from 'vitest'
import { ruOverrides } from '../locales/ru'

describe('Russian interface for Sub2API 0.2.31', () => {
  const admin = ruOverrides.admin
  const account = admin.accounts.openai
  const risk = admin.riskControl

  it('requires explicit account opt-in for API key relay, unlike direct OAuth', () => {
    expect(account.codexVideoReadBridgeDesc).toContain('При прямом подключении к OpenAI через OAuth')
    expect(account.codexVideoReadBridgeDesc).toContain('включите video_read, чтобы сервер')
    expect(account.codexVideoReadBridgeDesc).toContain('включение затронет их тоже')
    expect(account.codexVideoReadBridgeInherit).toBe('Сбросить настройку аккаунта')
    expect(account.codexVideoReadBridgeDesc).toContain(
      '«Сбросить настройку аккаунта»: для OAuth действуют настройки канала или сервера, а для аккаунтов с API-ключом сброс отключает video_read независимо от этих настроек.'
    )
    expect(account.codexVideoReadBridgeDesc).toContain('проверьте, поддерживает ли провайдер video_read')
    expect(account.codexVideoReadBridgeApiKeyDesc).toBe(
      'Передавать файлы через /v1/files и запросы video_read через /v1/responses без потоковой передачи. Используйте только для аккаунтов OpenAI с API-ключом, если провайдер работает через OAuth или его шлюз поддерживает video_read. По умолчанию функция выключена. Настройки канала и сервера не включают её автоматически.'
    )
    expect(account.codexVideoReadBridgeApiKeyEnabledDesc).toBe(
      'Разрешить этому аккаунту с API-ключом передавать файлы через /v1/files и запросы video_read через /v1/responses. Сначала убедитесь, что провайдер поддерживает video_read. Функция станет доступна и для группы аккаунта, даже если на сервере она по умолчанию выключена.'
    )
    expect(account.codexVideoReadBridgeApiKeyDisabledDesc).toBe(
      'По умолчанию выключено. Шлюз не направляет запросы video_read на этот аккаунт с API-ключом.'
    )
  })

  it('distinguishes the default scope from an enabled channel', () => {
    expect(admin.channels.form.codexVideoReadBridgeHint).toBe(
      'Если включить video_read для прямого подключения к OpenAI через OAuth, сервер будет временно хранить загруженные через /v1/files файлы MP4 в памяти и извлекать кадры для непотоковых запросов к /v1/responses. Это правило действует в группах OpenAI. Для аккаунта с API-ключом включите функцию в самом аккаунте. Настройка аккаунта имеет приоритет. Выберите «По настройкам сервера», чтобы не задавать отдельное правило для канала. На сервере функция по умолчанию выключена.'
    )
  })

  it('distinguishes provider refusals, automatic user bans and local session blocks', () => {
    expect(risk.action.claudeSafeguard).toBe('Блокировка Claude Safeguard')
    expect(risk.action.openaiSafety).toBe('Отказ провайдера по соображениям безопасности')
    expect(risk.inputDetailUpstreamError).toBe('Подробности отказа провайдера')
    expect(risk.cyberPolicyExcludeBan).toBe('Не учитывать отказы систем безопасности провайдера при автоблокировке')
    expect(risk.cyberPolicyExcludeBanHint).toBe(
      'Если включить эту настройку, отказы провайдера по соображениям безопасности, включая cyber_policy и Claude Safeguard, не запустят проверку для автоблокировки пользователя. Система исключит и прошлые отказы из подсчёта нарушений за выбранный период. При генерации изображений такие отказы всегда попадают только в журнал и не учитываются при автоблокировке. Запись в журнал сохраняется. Если настроены письма о срабатывании, они по-прежнему могут приходить. Письмо о блокировке отправляется только при самой блокировке.'
    )
    expect(admin.settings.features.riskControl.cyberSessionBlockHint).toBe(
      'Если автоблокировка включена, после отказа провайдера по правилам cyber_policy или Claude Safeguard шлюз заблокирует только эту сессию на заданный срок (TTL). В это время шлюз не будет пересылать её запросы провайдеру. Другие сессии с тем же ключом продолжат работать.'
    )
  })
})
