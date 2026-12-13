export default {
  name: "PeopleSearch.im: Email Deliverability Gate",
  description: "Live SMTP mailbox verification before sending outreach. Stops workflow when address is undeliverable.",
  key: "peoplesearch_email_deliverability_gate",
  version: "1.0.0",
  type: "action",
  props: {
    email: { type: "string", label: "Email Address" },
    exitOnUndeliverable: { type: "boolean", label: "Stop Workflow if Undeliverable", default: true },
  },
  async run({ $, fetchImpl = fetch }) {
    const apiKey = process.env.PEOPLESEARCH_API_KEY;
    if (!apiKey) throw new Error("Set PEOPLESEARCH_API_KEY in Pipedream Environment Variables.");
    const res = await fetchImpl("https://peoplesearch.im/api/v1/tools", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ tool: "email-verifier", input: { email: this.email } }),
    });
    const data = await res.json();
    const verdict = data?.result?.verdict || "unknown";
    if (this.exitOnUndeliverable && verdict === "undeliverable" && typeof $.flow?.exit === "function") {
      $.flow.exit(`Blocked undeliverable address: ${this.email}`);
    }
    $.export("$summary", `${this.email}: ${verdict}`);
    return { email: this.email, verdict, raw: data };
  },
};
