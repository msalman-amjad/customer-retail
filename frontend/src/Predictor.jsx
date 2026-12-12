import { useEffect, useState } from 'react'
import { checkHealth, liveApiConfigured, predictCustomer } from './api.js'
import { currencies, spendingFormat, spendingInPounds } from './currency.js'
import { number, profiles } from './segments.js'

const healthInterval = 15 * 60 * 1000
const fields = [
  { name: 'recency_days', label: 'Days since last order', hint: 'Use 0 for an order placed today.', min: 0, max: 36500, step: 1 },
  { name: 'order_count', label: 'Total orders', hint: 'Count completed orders.', min: 1, max: 1000000, step: 1 },
  { name: 'total_spend', label: 'Total spent', hint: 'Add up those same orders.' },
]
const blank = { recency_days: '', order_count: '', total_spend: '', currency: '' }
const example = { recency_days: '6', order_count: '18', total_spend: '6500', currency: 'GBP' }

export default function Predictor() {
  const [values, setValues] = useState(blank)
  const [request, setRequest] = useState({ state: 'idle' })
  const spendStep = values.currency
    ? 10 ** -spendingFormat(values.currency).resolvedOptions().maximumFractionDigits
    : 0.01

  useEffect(() => {
    if (!liveApiConfigured) return
    const controller = new AbortController()
    const poll = () => { void checkHealth(controller.signal) }
    // Defer the first check so React Strict Mode can cancel its trial effect before it sends a request.
    const initial = window.setTimeout(poll, 0)
    const interval = window.setInterval(poll, healthInterval)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(interval)
      controller.abort()
    }
  }, [])

  function updateValues(nextValues) {
    setValues(nextValues)
    setRequest({ state: 'idle' })
  }

  async function submit(event) {
    event.preventDefault()
    if (!liveApiConfigured || request.state === 'pending') return

    const customer = Object.fromEntries(fields.map(({ name }) => [name, Number(values[name])]))
    const currency = values.currency
    setRequest({ state: 'pending' })
    try {
      const spendInPounds = await spendingInPounds(customer.total_spend, currency)
      if (spendInPounds <= 0 || spendInPounds > 1_000_000_000) {
        throw new Error('The total spend is outside the range we can assess. Check the amount and currency.')
      }
      const { cluster, segment } = await predictCustomer(
        { ...customer, total_spend: spendInPounds },
        AbortSignal.timeout(80_000),
      )
      const profile = profiles[cluster]?.name === segment
        ? profiles[cluster]
        : Object.values(profiles).find(item => item.name === segment)
      setRequest({ state: 'success', profile, segment, customer, currency })
    } catch (error) {
      const message = error.name === 'TimeoutError' || error instanceof TypeError
        ? 'Give it a moment and try again.'
        : error.message
      setRequest({ state: 'error', message })
    }
  }

  const pending = request.state === 'pending'

  return (
    <section id="predict" className="section-block" aria-labelledby="predict-title">
      <div className="section-heading">
        <h2 id="predict-title">Assess a customer</h2>
        <p>Enter one customer's purchase history. You'll get a customer profile and a suggested follow-up.</p>
      </div>
      <div className="prediction-grid">
        <form className="panel prediction-form" onSubmit={submit}>
          <fieldset disabled={pending}>
            <legend className="form-title">Purchase details</legend>
            <div className="form-fields">
              {fields.map(({ name, label, hint, min, max, step }) => (
                <div key={name}>
                  <label htmlFor={name}>{label}</label>
                  <input id={name} name={name} type="number" inputMode={(step ?? spendStep) === 1 ? 'numeric' : 'decimal'} required min={min ?? spendStep} max={max} step={step ?? spendStep}
                    aria-describedby={`${name}-hint`} value={values[name]}
                    onChange={event => updateValues({ ...values, [name]: event.target.value })} />
                  <small id={`${name}-hint`}>{hint}</small>
                </div>
              ))}
              <div>
                <label htmlFor="currency">Currency</label>
                <select id="currency" name="currency" required aria-describedby="currency-hint" value={values.currency}
                  onChange={event => updateValues({ ...values, currency: event.target.value })}>
                  <option value="" disabled>Select currency</option>
                  {currencies.map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
                </select>
                <small id="currency-hint">Use the same currency for all orders.</small>
              </div>
            </div>
            <div className="form-actions">
              <button className="button button-dark" type="submit" disabled={!liveApiConfigured}>
                {pending ? 'Assessing…' : 'Get recommendation'} <span aria-hidden="true">→</span>
              </button>
              <button className="text-button" type="button" onClick={() => updateValues(example)}>Use example</button>
            </div>
          </fieldset>
        </form>
        <div className="panel prediction-result" role="status" data-color={request.profile?.color}>
          {request.state === 'success' ? (
            <>
              <p className="detail-label"><span className="color-dot" /> Customer profile</p>
              <h3>{request.segment}</h3>
              <p className="result-copy">{number.format(request.customer.recency_days)}d since last order · {number.format(request.customer.order_count)} orders · {spendingFormat(request.currency).format(request.customer.total_spend)} spent</p>
              {request.currency !== 'GBP' ? <p className="result-copy">This assessment uses an estimated currency conversion.</p> : null}
              {request.profile ? (
                <div className="action-note">
                  <p className="detail-label">Suggested follow-up</p>
                  <h4>{request.profile.nextStep}</h4>
                  <p>{request.profile.action}</p>
                </div>
              ) : <p className="result-copy">See <a href="#playbook" className="inline-link">Campaign ideas</a> for ways to follow up.</p>}
            </>
          ) : request.state === 'error' ? (
            <><h3>Assessment unavailable</h3><p className="result-copy">{request.message}</p></>
          ) : pending ? (
            <><h3>Assessing this customer…</h3><p className="result-copy">This can take a moment. Your details will stay in the form.</p></>
          ) : (
            <><h3>Your recommendation</h3><p className="result-copy">{liveApiConfigured ? 'Enter purchase details or use the example to get started.' : 'Customer assessments are currently unavailable. You can still browse campaign ideas below.'}</p></>
          )}
        </div>
      </div>
    </section>
  )
}
