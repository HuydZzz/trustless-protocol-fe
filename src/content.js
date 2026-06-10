// All site copy — sourced verbatim from Web.pdf. Do not paraphrase.

export const HERO = {
  title: ['Trustless', 'Messaging', 'Protocol'],
  note: '*transports blockchain data securely',
  tagline: 'The HTTPS of blockchains',
  poweredBy: 'Powered by ZK',
}

export const STORY = [
  {
    id: 'story-1',
    lines: ['Blockchains are secure', "But they can't talk by themselves"],
  },
  {
    id: 'story-2',
    text: 'The middleware infrastructures (a.k.a bridges, oracles,...) that help connect to blockchains are',
    emphasis: ['Expensive', 'No Where Near As Secure'],
    suffix: 'as the blockchains they connect to.',
    stat: { value: '$3B', label: 'They are responsible for $3B hacked' },
  },
  {
    id: 'story-3',
    lines: ['TMP is the solution.', 'With TMP, blockchains can talk by themselves'],
    sub: 'Your on-chain data will be transportable, secured by its own source blockchain',
  },
]

export const COMPARISON = {
  heading: 'Why Trustless Messaging Protocol',
  rows: [
    {
      label: 'Security',
      tmp: {
        verdict: 'Strong',
        detail:
          "TMP uses the source blockchain's consensus to verify its own data, achieving the highest level of security with no trust assumptions",
      },
      existing: {
        verdict: 'Weak',
        detail:
          'Relies on third-party infrastructure for attestation of data, exposed to various attack vectors',
      },
    },
    {
      label: 'Cost',
      tmp: {
        verdict: 'Very cheap',
        detail: 'Low to zero operation cost as only a zk prover is needed',
      },
      existing: {
        verdict: 'Very expensive',
        detail:
          'Complex multi-node infrastructures require high costs for both integration and operation',
      },
    },
    {
      label: 'Use cases',
      tmp: {
        verdict: 'Flexible',
        detail: 'Supports all types of blockchain data as well as all types of integrations',
      },
      existing: {
        verdict: 'Fixed and limited',
        detail: 'Only supports predefined data types for cross-chain bridges',
      },
    },
  ],
}

export const USECASES = {
  heading: 'Use cases',
  sub: 'Generic data integration',
  note: '*not just cross-chain bridge',
  cards: [
    {
      title: 'Oracle',
      detail: 'Truthful blockchain data source for another blockchain',
    },
    {
      title: 'CEX Deposit Handler',
      detail: 'Verified on-chain token transfer events',
    },
    {
      title: 'Cross-chain Bridge',
      detail: 'Token bridge, transfer messaging between chains',
    },
    {
      title: 'x402 Confirmation Layer',
      detail: 'Verified on-chain token transfer events',
    },
    {
      title: 'Trustless UI',
      detail: 'Secured UI showing data actually backed by the chain consensus',
    },
    {
      title: 'Payment App Handler',
      detail: 'Verified on-chain token transfer events',
    },
    {
      title: 'On-chain DID',
      detail: 'DID registered on chain',
    },
  ],
}
