export default {
  name: "PeopleSearch.im: Inbound Lead Reverse Email Enrichment",
  description: "Verify an inbound signup email and enrich it with full name, job title, company, and LinkedIn profile URL.",
  key: "peoplesearch_inbound_reverse_enrich",
  version: "1.0.0",
  type: "action",
  props: {
    email: { type: "string", label: "Inbound Work Email" },
  },
  async run({ $, fetchImpl = fetch }) {
    const apiKey = process.env.PEOPLESEARCH_API_KEY;
    if (!apiKey) throw new Error("Set PEOPLESEARCH_API_KEY in Pipedream Environment Variables.");
    const headers = { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" };

    const [vRes, rRes] = await Promise.all([
      fetchImpl("https://peoplesearch.im/api/v1/tools", {
        method: "POST",
        headers,
        body: JSON.stringify({ tool: "email-verifier", input: { email: this.email } }),
      }),
      fetchImpl("https://peoplesearch.im/api/v1/tools", {
        method: "POST",
        headers,
        body: JSON.stringify({ tool: "reverse-email-lookup", input: { email: this.email } }),
      }),
    ]);
    const verification = await vRes.json();
    const reverse = await rRes.json();
    const profile = reverse?.result?.profile || null;
    $.export("$summary", profile ? `Enriched ${profile.name} (${profile.title} @ ${profile.company})` : `Verified ${this.email}`);
    return { email: this.email, verification: verification.result || verification, profile };
  },
};
