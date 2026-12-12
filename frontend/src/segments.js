export const profiles = {
  0: {
    name: 'Occasional buyers',
    color: 'green',
    nextStep: 'Encourage another order',
    action: 'Follow up with products that complement their last purchase. For a first-time buyer, try a small second-order offer.',
  },
  1: {
    name: 'Inactive buyers',
    color: 'blue',
    nextStep: 'Give them a reason to return',
    action: 'Send one win-back message featuring something new since their last visit. Use their past purchases to choose what to highlight.',
  },
  2: {
    name: 'Top spenders',
    color: 'orange',
    nextStep: 'Offer a VIP perk',
    action: 'Invite them to an early product release or offer priority support. Choose a benefit that suits what they already buy.',
  },
  3: {
    name: 'Active repeat buyers',
    color: 'brown',
    nextStep: 'Reward repeat visits',
    action: 'Give regular customers early access to a new collection, or recommend products that pair with their usual purchases.',
  },
}

export const number = new Intl.NumberFormat('en-GB')
