import test from "node:test";
import assert from "node:assert/strict";
import deliverComp from "../components/deliver-icp-leads.mjs";
import reverseComp from "../components/inbound-reverse-enrich.mjs";
import finderComp from "../components/work-email-finder.mjs";
import gateComp from "../components/email-deliverability-gate.mjs";

const makeDollar = () => {
  const exported = {};
  let exited = null;
  return {
    exported,
    get exited() { return exited; },
    export(k, v) { exported[k] = v; },
    flow: { exit(reason) { exited = reason; } },
  };
};

test("Pipedream components call correct PeopleSearch.im endpoints", async () => {
  process.env.PEOPLESEARCH_API_KEY = "sk_sift_test";
  const calls = [];
  const mockFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    if (url.endsWith("/search")) return { ok: true, status: 200, json: async () => ({ ok: true, total: 12 }) };
    if (url.endsWith("/deliver")) return { ok: true, status: 200, json: async () => ({ ok: true, profiles: [{ name: "Sam", email: "sam@co.com" }] }) };
    if (body.tool === "email-verifier") return { ok: true, status: 200, json: async () => ({ ok: true, result: { verdict: "undeliverable" } }) };
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { found: true, profile: { name: "Sam", title: "CTO", company: "Co" } } }) };
  };

  const d1 = makeDollar();
  const out1 = await deliverComp.run.call({ query: "CTOs in NYC", count: 3, withEmail: true }, { $: d1, fetchImpl: mockFetch });
  assert.equal(out1.profiles.length, 1);

  const d2 = makeDollar();
  const out2 = await reverseComp.run.call({ email: "sam@co.com" }, { $: d2, fetchImpl: mockFetch });
  assert.equal(out2.profile.name, "Sam");

  const d3 = makeDollar();
  await finderComp.run.call({ firstname: "Sam", lastname: "Lee", companyOrDomain: "co.com" }, { $: d3, fetchImpl: mockFetch });
  assert.match(d3.exported.$summary, /Found verified email/);

  const d4 = makeDollar();
  await gateComp.run.call({ email: "bad@co.com", exitOnUndeliverable: true }, { $: d4, fetchImpl: mockFetch });
  assert.match(d4.exited, /Blocked undeliverable/);
  assert.equal(calls.length, 6);
});
