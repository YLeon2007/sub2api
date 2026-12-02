import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import ru from '../locales/ru'

const { t } = createI18n({
  legacy: false,
  locale: 'ru',
  fallbackLocale: false,
  missingWarn: false,
  messages: { ru },
}).global

const excluded = 'admin.riskControl.excludedAccounts'
const manifest = 'admin.groups.codexModelsManifest'
const scheduling = 'admin.accounts'

const v0227Messages = [
  [`${scheduling}.cnProviders.schedulingThresholdCreateHint`,
    'Необязательно: задайте для этого аккаунта свой порог автоматической приостановки вместо порога платформы (процент использования в окне учёта провайдера). Если флажок снят, действует системная настройка.'],
  [`${excluded}.title`, 'Исключённые аккаунты'],
  [`${excluded}.hint`,
    'Найдите и добавьте аккаунты провайдеров в выбранных группах аудита, в том числе аккаунты с OAuth и API-ключами. Запросы, направленные в эти аккаунты, пропускают модерацию контента: это исключение имеет наивысший приоритет.'],
  [`${excluded}.searchPlaceholder`, 'Поиск по имени аккаунта или #ID…'],
  [`${excluded}.selectGroupFirst`, 'Перед поиском аккаунтов выберите выше хотя бы одну группу аудита'],
  [`${excluded}.scopeAllHint`, 'Поиск аккаунтов провайдеров во всех группах'],
  [`${excluded}.summaryNone`, 'Нет исключённых аккаунтов'],
  [`${excluded}.clearAll`, 'Очистить список'],
  [`${excluded}.alreadyAdded`, 'Добавлен'],
  [`${excluded}.noSearchResults`, 'В заданной области поиска нет подходящих аккаунтов'],
  [`${excluded}.searchFailed`, 'Не удалось выполнить поиск аккаунтов'],
  [`${manifest}.keepHiddenAutoModes`, 'Сохранять скрытые провайдером автоматические режимы Codex'],
  [`${manifest}.keepHiddenAutoModesHint`,
    'Сохраняет автоматические режимы, которые провайдер уже скрывает в списке моделей, например codex-auto-review. Codex проверяет запросы на одобрение с помощью отдельной модели. Если других изменений в манифесте провайдера нет, сохраняется исходный ETag. По умолчанию выключено.'],
  ['usage.statsUnavailable', 'Статистика использования недоступна'],
] as const

const countedMessages = [
  [`${excluded}.scopeSelectedHint`, 'Поиск аккаунтов провайдеров в выбранных группах аудита. Групп: '],
  [`${excluded}.summaryCount`, 'Исключено аккаунтов: '],
  [`${excluded}.selectedCount`, 'Добавлено исключённых аккаунтов: '],
] as const

const countCases = countedMessages.flatMap(([key, prefix]) =>
  [1, 2, 5, 21].map((count) => [key, count, `${prefix}${count}`] as const),
)

describe('v0.2.27 Russian product copy without locale fallback', () => {
  it.each(v0227Messages)('renders %s', (key, expected) => {
    expect(t(key)).toBe(expected)
  })

  it.each(countCases)('renders %s with named count %d', (key, count, expected) => {
    expect(t(key, { count })).toBe(expected)
  })

  it('keeps the enabled threshold at 100 distinct from inheriting the platform setting', () => {
    expect(t(`${scheduling}.accountSchedulingThresholdOverrideDisabledHint`)).toBe(
      'Используйте 1–100. Аккаунт временно исключается из маршрутизации после достижения этого процента использования; 100 отключает авто-паузу для этого аккаунта.',
    )
  })

  it('keeps the two existing image cost labels distinct in the new admin Excel columns', () => {
    expect(t('usage.imageInputCost')).toBe('Стоимость входных изображений')
    expect(t('usage.imageOutputCost')).toBe('Стоимость вывода изображения')
  })
})
