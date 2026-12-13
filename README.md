# Pipedream PeopleSearch.im Workflows

Ready-to-deploy Pipedream Node.js (`defineComponent`) and Python workflow steps wired directly to PeopleSearch.im API keys (`PEOPLESEARCH_API_KEY`).

## Included Pipedream Components

1. `components/deliver-icp-leads.mjs`: Scheduled or HTTP-triggered plain-English ICP lead list builder (calls `/api/v1/search` free preview, checks `/api/v1/credits`, and delivers verified work emails via `/api/v1/deliver`).
2. `components/inbound-reverse-enrich.mjs`: Webhook-triggered inbound signup enricher (HubSpot, Typeform, Stripe, Clerk -> live SMTP verify + reverse email lookup -> LinkedIn URL, role, company).
3. `components/work-email-finder.mjs`: Enrich a row from Google Sheets, Airtable, or Notion (`firstname`, `lastname`, `companyOrDomain` -> live SMTP-verified work email).
4. `components/email-deliverability-gate.mjs`: Pre-send bounce guard checking live SMTP deliverability before enrolling contacts into Smartlead, Instantly, or HubSpot sequences.
5. `python/enrich_step.py`: Drop-in Pipedream Python step using only the Python standard library (zero extra packages).

## How to Use in Pipedream

1. Create a new workflow at [pipedream.com](https://pipedream.com) and choose your trigger (HTTP Webhook, Schedule, Google Sheets, HubSpot, Stripe).
2. Add a **Node.js** or **Python** code step and paste any component from `components/` or `python/`.
3. Add `PEOPLESEARCH_API_KEY` to your Pipedream Environment Variables (Settings -> Environment Variables) with your key from [peoplesearch.im/developers](https://peoplesearch.im/developers).
4. Test locally: `npm test`.

## API Keys and Prepaid Stripe Credit Packs

1. Create a free account and generate an API key (`sk_sift_...`) at [peoplesearch.im/developers](https://peoplesearch.im/developers) (10 free credits included; preview search works keyless).
2. Top up anytime with one-time prepaid Stripe credit packs at [peoplesearch.im/pricing](https://peoplesearch.im/pricing) (credits never expire, zero seat fees, no required subscription):

| Pack | Price (One-Time) | Credits | Cost / Credit | Typical Output |
| :--- | :--- | :--- | :--- | :--- |
| Trial | $5 | 100 | $0.050 | ~50 full profiles with verified work emails |
| Starter | $19 | 500 | $0.038 | ~250 full profiles with verified work emails |
| Scale | $50 | 1,800 | $0.028 | ~900 full profiles with verified work emails |
| Agency | $150 | 5,600 | $0.027 | ~2,800 full profiles with verified work emails |

Optional monthly rollover plans ($19/mo for 600 credits, $49/mo for 1,800 credits, $149/mo for 6,000 credits) and pay-per-call HTTP 402 agent endpoints (x402 USDC on Base and Stripe MPP on Tempo USDC.e) are also available. Credits spent on work email lookups are automatically refunded if no verified address is found.

