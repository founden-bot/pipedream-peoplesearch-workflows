export default {
  name: "PeopleSearch.im: Find Verified Work Email",
  description: "Find and live SMTP-verify a person's work email from first name, last name, and company or domain. Refunded automatically if not found.",
  key: "peoplesearch_find_work_email",
  version: "1.0.0",
  type: "action",
  props: {
    firstname: { type: "string", label: "First Name" },
    lastname: { type: "string", label: "Last Name" },
    companyOrDomain: { type: "string", label: "Company Name or Domain" },
  },
  async run({ $, fetchImpl = fetch }) {
    const apiKey = process.env.PEOPLESEARCH_API_KEY;
    if (!apiKey) throw new Error("Set PEOPLESEARCH_API_KEY in Pipedream Environment Variables.");
    const res = await fetchImpl("https://peoplesearch.im/api/v1/tools", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        tool: "work-email-finder",
        input: { firstname: this.firstname, lastname: this.lastname, companyOrDomain: this.companyOrDomain },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    $.export("$summary", data?.result?.found ? `Found verified email for ${this.firstname} ${this.lastname}` : "No verified email found (credit refunded)");
    return data;
  },
};
