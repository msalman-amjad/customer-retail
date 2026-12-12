export const currencies = [
  ['AED', 'UAE dirham'],
  ['AUD', 'Australian dollar'],
  ['BDT', 'Bangladeshi taka'],
  ['BRL', 'Brazilian real'],
  ['CAD', 'Canadian dollar'],
  ['CHF', 'Swiss franc'],
  ['CNY', 'Chinese yuan'],
  ['EGP', 'Egyptian pound'],
  ['EUR', 'Euro'],
  ['GBP', 'British pound'],
  ['HKD', 'Hong Kong dollar'],
  ['IDR', 'Indonesian rupiah'],
  ['INR', 'Indian rupee'],
  ['JPY', 'Japanese yen'],
  ['KES', 'Kenyan shilling'],
  ['KRW', 'South Korean won'],
  ['MXN', 'Mexican peso'],
  ['MYR', 'Malaysian ringgit'],
  ['NGN', 'Nigerian naira'],
  ['NZD', 'New Zealand dollar'],
  ['PHP', 'Philippine peso'],
  ['PKR', 'Pakistani rupee'],
  ['SAR', 'Saudi riyal'],
  ['SGD', 'Singapore dollar'],
  ['THB', 'Thai baht'],
  ['TRY', 'Turkish lira'],
  ['USD', 'US dollar'],
  ['VND', 'Vietnamese dong'],
  ['ZAR', 'South African rand'],
]

export function spendingFormat(currency) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
  })
}

export async function spendingInPounds(amount, currency) {
  if (currency === 'GBP') return amount

  const code = currency.toLowerCase()
  const onVercel = window.location.hostname.endsWith('.vercel.app')
  const sources = [
    {
      url: onVercel ? `/api/rates/${currency}` : `https://api.frankfurter.dev/v2/rate/${currency}/GBP`,
      readRate: data => data.base === currency && data.quote === 'GBP' ? data.rate : undefined,
    },
    {
      url: onVercel ? `/api/rates-fallback/${code}.json` : `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${code}.json`,
      readRate: data => data[code]?.gbp,
    },
  ]

  for (const { url, readRate } of sources) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      })
      if (!response.ok) continue
      const rate = readRate(await response.json())
      if (Number.isFinite(rate) && rate > 0) return amount * rate
    } catch {
      // Try the next rate source.
    }
  }

  throw new Error("We couldn't get an exchange rate for this currency. Try again in a moment.")
}
