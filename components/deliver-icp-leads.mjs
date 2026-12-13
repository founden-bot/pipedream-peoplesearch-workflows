export default {
  name: "PeopleSearch.im: Deliver ICP Leads with Verified Emails",
  description: "Preview a plain-English ICP query for free, verify credit balance, and deliver unlocked profiles with live SMTP-verified work emails.",
  key: "peoplesearch_deliver_icp_leads",
  version: "1.0.0",
  type: "action",
  props: {
    query: { type: "string", label: "Plain-English ICP Query", default: "VP Sales at Series B SaaS companies in New York" },
    count: { type: "integer", label: "Profiles to Deliver", default: 5, min: 1, max: 100 },
    withEmail: { type: "boolean", label: "Include Live-Verified Work Emails", default: true },
  },
  async run({ $, steps, fetchImpl = fetch }) {
    const apiKey = process.env.PEOPLESEARCH_API_KEY;
    if (!apiKey) throw new Error("Set PEOPLESEARCH_API_KEY in Pipedream Environment Variables (https://peoplesearch.im/developers).");
    const headers = { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" };

    const previewRes = await fetchImpl("https://peoplesearch.im/api/v1/search", {
      method: "POST",
      headers,
      body: JSON.stringify({ entity: "people", query: this.query, limit: 3 }),
    });
    const preview = await previewRes.json();
    if (!preview.total) {
      $.export("$summary", `No matches for "${this.query}" (0 credits spent)`);
      return { ok: true, total: 0, profiles: [] };
    }

    const deliverRes = await fetchImpl("https://peoplesearch.im/api/v1/deliver", {
      method: "POST",
      headers,
      body: JSON.stringify({ query: this.query, count: this.count, withEmail: this.withEmail }),
    });
    const delivered = await deliverRes.json();
    if (!deliverRes.ok) throw new Error(delivered.error || `HTTP ${deliverRes.status}`);

    const profiles = delivered.profiles || [];
    $.export("$summary", `Delivered ${profiles.length} profiles (${profiles.filter((p) => p.email).length} verified emails)`);
    return delivered;
  },
};
