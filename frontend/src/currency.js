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

  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rate/${currency}/GBP`, {
      signal: AbortSignal.timeout(8000),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (response.ok) {
      const { base, quote, rate } = await response.json()
      if (base === currency && quote === 'GBP' && Number.isFinite(rate) && rate > 0) {
        return amount * rate
      }
    }
  } catch {
    // The form keeps the entered details so the retailer can retry.
  }

  throw new Error("We couldn't get an exchange rate for this currency. Try again in a moment.")
}
