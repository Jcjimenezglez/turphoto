import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BILLING_PLANS } from "../lib/billing";

type Campaign = {
  id: string;
  name: string;
  language: string;
  offer: string;
  customer_problem: string;
  target_role: string;
  target_geography: string;
  target_company_size: string;
  positive_criteria: string[];
  negative_criteria: string[];
  example_clients: string[];
  instructions: string;
  followup_instructions: string;
  followups: { max_touches: number; delay_days: number };
};

type Doc = {
  project: { company_description: string; support_email: string };
  reply_facts: {
    pricing: string;
    capabilities_and_integrations: string;
    proof_and_case_studies: string;
    reply_instructions: string;
  };
  campaigns: Campaign[];
};

const doc = JSON.parse(readFileSync("data/explee/campaigns.json", "utf8")) as Doc;
const playbook = readFileSync("docs/explee-campaigns.md", "utf8");
const suppress = readFileSync("data/explee/suppress-already-contacted.csv", "utf8")
  .trim()
  .split("\n")
  .slice(1)
  .filter(Boolean);

assert.equal(doc.campaigns.length, 3);
assert.equal(doc.project.support_email, "julio@shoturo.com");
assert.match(doc.project.company_description, /do not generate a fake vehicle/i);

const casual = BILLING_PLANS.find((p) => p.key === "casualHost");
assert.ok(casual);
assert.equal(casual.price, 29.99);
assert.equal(casual.credits, 35);
assert.match(doc.reply_facts.pricing, /\$29\.99 for 35 credits/);
assert.match(doc.reply_facts.pricing, /\$89\.99 for 100 credits/);
assert.match(doc.reply_facts.pricing, /\$219\.99 for 250 credits/);
assert.match(doc.reply_facts.pricing, /\$499\.99 for 600 credits/);
assert.match(doc.reply_facts.pricing, /no subscription/i);
assert.doesNotMatch(doc.reply_facts.pricing, /1 free photo/i);
assert.match(doc.reply_facts.reply_instructions, /Do not push a demo call/);
assert.match(doc.reply_facts.capabilities_and_integrations, /5000×3354/);

const max = {
  name: 80,
  text: 2000,
  brief: 3000,
  criterion: 200,
  criteriaCount: 20,
  examples: 50,
};

for (const campaign of doc.campaigns) {
  assert.ok(campaign.name.length <= max.name, `${campaign.id} name too long`);
  for (const [field, value] of [
    ["offer", campaign.offer],
    ["customer_problem", campaign.customer_problem],
    ["target_role", campaign.target_role],
    ["target_geography", campaign.target_geography],
    ["target_company_size", campaign.target_company_size],
  ] as const) {
    assert.ok(value.length <= max.text, `${campaign.id} ${field} too long (${value.length})`);
  }
  assert.ok(campaign.instructions.length <= max.brief, `${campaign.id} instructions too long`);
  assert.ok(
    campaign.followup_instructions.length <= max.brief,
    `${campaign.id} followup_instructions too long`
  );
  assert.ok(campaign.positive_criteria.length <= max.criteriaCount);
  assert.ok(campaign.negative_criteria.length <= max.criteriaCount);
  assert.ok(campaign.example_clients.length <= max.examples);
  for (const item of [
    ...campaign.positive_criteria,
    ...campaign.negative_criteria,
    ...campaign.example_clients,
  ]) {
    assert.ok(item.length <= max.criterion, `${campaign.id} criterion too long: ${item}`);
  }
  assert.ok(campaign.followups.max_touches >= 1 && campaign.followups.max_touches <= 3);
  assert.match(playbook, new RegExp(campaign.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
}

assert.equal(doc.campaigns[0]?.id, "turo-p2p-rental-fleets-us");
assert.equal(doc.campaigns[0]?.language, "auto");
assert.ok(doc.campaigns[0]?.negative_criteria.some((c) => /Hertz/i.test(c)));
assert.ok(doc.campaigns[0]?.negative_criteria.some((c) => /Turo photographers/i.test(c)));

assert.ok(suppress.length >= 45, `expected a full Resend suppress list, got ${suppress.length}`);
assert.ok(suppress.some((line) => line.toLowerCase().startsWith("booking@ampedautorentals.com,")));
assert.ok(suppress.some((line) => line.toLowerCase().startsWith("info@amanimiami.com,")));
assert.ok(suppress.some((line) => line.includes("bounced_resend")));
assert.match(playbook, /suppress-already-contacted\.csv/);
assert.match(playbook, /Campaign 1 only/);

console.log("explee campaign fixtures ok");
