import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import Pagination from '@/components/common/Pagination.vue'
import ru from '../locales/ru'

describe('Russian interface for Sub2API 0.2.32', () => {
  it('distinguishes local Composite selection failures from upstream responses', () => {
    const rules = ru.admin.errorPassthrough
    expect(rules.description).toBe(
      'Настройте ответы клиентам при ошибках провайдера и при отсутствии доступных аккаунтов в композитной группе.'
    )
    expect(rules.form.keywordsHint).toBe(
      'Укажите по одному ключевому слову в строке. Регистр не важен. С ключевым словом composite_no_available_accounts правило действует только для ответов 503, когда шлюз не может выбрать аккаунт в композитной группе.'
    )
  })

  it.each(['ru', 'ru-RU'])('reports lower bounds and restores exact totals in %s', async (locale) => {
    const wrapper = mount(Pagination, {
      props: { page: 1, pageSize: 20, total: 21, totalIsLowerBound: true, showPageSizeSelector: false },
      global: {
        plugins: [createI18n({ legacy: false, locale, messages: { [locale]: ru } })],
        stubs: { Icon: true, Select: true }
      }
    })
    const text = () => wrapper.text().replace(/\s+/g, ' ')
    expect(text()).toContain('Страница 1. Всего страниц: не менее 2')
    expect(text()).toContain('результатов: не менее 21')
    await wrapper.get('button[aria-label="Далее"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[2]])
    await wrapper.setProps({ page: 2, total: 37, totalIsLowerBound: false })
    expect(text()).toContain('Страница 2 из 2')
    expect(text()).toContain('результатов: 37')
    expect(text()).not.toContain('не менее')
    wrapper.unmount()
  })
})
