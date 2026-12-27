import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { adminAccessPermissionLabel, adminAccessCategoryLabel } from '@/utils/adminAccessKeyLabels'
import ru from '../locales/ru'

describe('Russian interface for Sub2API 0.2.33', () => {
  it('distinguishes user bans from image evidence and quota pauses', () => {
    expect(ru.admin.riskControl.cyberPolicyExcludeBan).toBe(
      'Не учитывать отказы систем безопасности провайдера при автоблокировке'
    )
    expect(ru.admin.riskControl.cyberPolicyExcludeBanHint).toBe(
      'Если включить эту настройку, отказы провайдера по соображениям безопасности, включая cyber_policy и Claude Safeguard, не запустят проверку для автоблокировки пользователя. Система исключит и прошлые отказы из подсчёта нарушений за выбранный период. При генерации изображений такие отказы всегда попадают только в журнал и не учитываются при автоблокировке. Запись в журнал сохраняется. Если настроены письма о срабатывании, они по-прежнему могут приходить. Письмо о блокировке отправляется только при самой блокировке.'
    )
    expect(ru.admin.accounts.autoPauseDisabledHint).toBe(
      'Если включить эту настройку, расход за соответствующий период (5 часов или 7 дней) не приостановит работу аккаунта автоматически. Это касается и порога платформы, и квоты OpenAI. Из-за других ограничений или ошибок аккаунт по-прежнему может временно не получать запросы.'
    )
  })

  it('describes native search billing and its off switch', () => {
    expect(ru.admin.groups.geminiGroundingPricing.title).toBe(
      'Поиск Google в Gemini'
    )
    expect(ru.admin.groups.geminiGroundingPricing.description).toBe(
      'Для текстовых запросов через собственный API Gemini 3 и новее доплата за поиск Google зависит от числа уникальных непустых запросов в поле webSearchQueries ответа Gemini. Оставьте поле пустым или укажите 0, чтобы отключить доплату.'
    )
    expect(ru.admin.groups.geminiGroundingPricing.price).toBe(
      'Цена за 1 000 поисковых запросов (доллары США)'
    )
  })

  it('preserves mirror examples and displays the invalid URL', () => {
    expect(ru.admin.settings.registration.frontendUrlAllowlist).toBe(
      'Дополнительные разрешённые адреса панели'
    )
    expect(ru.admin.settings.registration.frontendUrlAllowlistHint).toBe(
      'Необязательно. Укажите по одному адресу HTTP или HTTPS в строке. Если источник запроса на сброс пароля (Origin) совпадёт с источником одного из адресов в списке, в письмо попадёт ссылка с этим адресом вместо основного адреса панели.'
    )
    expect(ru.admin.settings.registration.frontendUrlAllowlistInvalid).toBe(
      'Недопустимый адрес панели: {url}. Укажите абсолютный URL с протоколом HTTP или HTTPS без имени пользователя, пароля, строки запроса и фрагмента.'
    )
    expect(ru.admin.settings.registration.frontendUrlAllowlistPlaceholder).toBe(
      'https://mirror.example.com\nhttps://alt.example.com'
    )
    const { t } = createI18n({ legacy: false, locale: 'ru', messages: { ru } }).global
    expect(t('admin.settings.registration.frontendUrlAllowlistInvalid', { url: 'bad?x' }))
      .toBe(ru.admin.settings.registration.frontendUrlAllowlistInvalid.replace('{url}', 'bad?x'))
  })

  it('matches both read-only Claude permission surfaces', () => {
    expect(ru.adminAccessKeys.permissions.claude_dresets_dread.label).toBe(
      'Просмотр остатка сбросов Claude без расходования попыток'
    )
    expect(ru.adminAccessKeys.permissions.claude_dresets_dread.category).toBe(
      'Аккаунты Claude'
    )
    const permission = { id: 'claude.resets.read', label: 'Read remaining Claude resets (never uses one)' }
    const display = ru.adminAccessKeys.permissions.claude_dresets_dread
    expect(adminAccessPermissionLabel(permission, 'ru-RU')).toBe(display.label)
    expect(adminAccessCategoryLabel('Claude', 'ru_RU')).toBe(display.category)
    expect(adminAccessPermissionLabel(permission, 'en')).toBe(permission.label)
    expect(adminAccessCategoryLabel('Claude', 'zh')).toBe('Claude')
  })
})
