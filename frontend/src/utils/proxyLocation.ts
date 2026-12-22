type ProxyLocation = {
  country?: string
  country_code?: string
  city?: string
}

// Only exact, verified city names for the same country. Intl has no city-name data.
const knownCities = [
  { code: 'SK', names: ['Bratislava', '布拉迪斯拉发'], ru: 'Братислава', zh: '布拉迪斯拉发' },
  { code: 'US', names: ['New York', 'New York City', '纽约市'], ru: 'Нью-Йорк', zh: '纽约市' }
]

// Format at the display boundary; neither the API response nor the shared cache is localized in place.
export function createProxyLocationFormatter(locale: string) {
  const language = locale.toLowerCase().split(/[-_]/)[0]
  const localized = language === 'ru' || language === 'zh' ? language : undefined
  const regions = localized && typeof Intl.DisplayNames === 'function' &&
    Intl.DisplayNames.supportedLocalesOf(localized).length > 0
    ? new Intl.DisplayNames(localized, { type: 'region', style: 'short', fallback: 'none' })
    : undefined

  function country(location: ProxyLocation) {
    const code = location.country_code?.toUpperCase()
    const name = code && /^[A-Z]{2}$/.test(code) && code !== 'ZZ' ? regions?.of(code) : undefined
    return name || location.country
  }

  function label(location: ProxyLocation) {
    const code = location.country_code?.toUpperCase()
    const city = location.city
    const known = localized && city
      ? knownCities.find(entry => entry.code === code && entry.names.includes(city))
      : undefined
    return [country(location), known && localized ? known[localized] : city].filter(Boolean).join(' · ')
  }

  return { country, label }
}
