import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appOutput = resolve(".next/server/app");
const html = readFileSync(resolve(appOutput, "index.html"), "utf8");
const robots = readFileSync(resolve(appOutput, "robots.txt.body"), "utf8");
const sitemap = readFileSync(resolve(appOutput, "sitemap.xml.body"), "utf8");
const llms = readFileSync(resolve(appOutput, "llms.txt.body"), "utf8");
const jsonLdMatches = [
  ...html.matchAll(
    /<script\b(?=[^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/gi,
  ),
];

assert.equal(jsonLdMatches.length, 1, "Expected one linked homepage JSON-LD graph.");

const graphData = JSON.parse(jsonLdMatches[0][1]);
assert.ok(Array.isArray(graphData["@graph"]), "Expected a JSON-LD @graph.");
const definitions = new Set();
const references = new Set();

function inspectJsonLd(value) {
  if (Array.isArray(value)) {
    value.forEach(inspectJsonLd);
    return;
  }
  if (value === null || typeof value !== "object") return;

  if (typeof value["@id"] === "string") {
    if (value["@type"]) definitions.add(value["@id"]);
    else references.add(value["@id"]);
  }
  Object.values(value).forEach(inspectJsonLd);
}

inspectJsonLd(graphData["@graph"]);
for (const reference of references) {
  assert.ok(definitions.has(reference), `Unresolved JSON-LD @id reference: ${reference}`);
}

const business = graphData["@graph"].find(
  (node) => Array.isArray(node["@type"]) && node["@type"].includes("HomeAndConstructionBusiness"),
);
assert.ok(business, "Expected a HomeAndConstructionBusiness node.");
assert.ok(business["@type"].includes("Organization"), "Expected the same node to be an Organization.");
assert.ok(
  graphData["@graph"].some((node) => node["@type"] === "FAQPage"),
  "Expected FAQ structured data.",
);
assert.equal((html.match(/<h1(?:\s|>)/gi) || []).length, 1, "Expected exactly one H1.");
const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
assert.ok(description, "Expected a homepage meta description.");
assert.ok(description.length >= 140 && description.length <= 160, "Expected a 140–160 character description.");
assert.match(html, /<title>C\.METRIS:/, "Expected the homepage title to start with the brand.");
assert.match(html, /<meta[^>]+name="robots"[^>]+content="[^"]*index/);
assert.doesNotMatch(html, /noindex|nosnippet|max-snippet\s*:\s*0/i);

for (const crawler of [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "DuckAssistBot",
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "meta-externalagent",
  "Amazonbot",
]) {
  assert.ok(robots.includes(crawler), `Missing crawler policy for ${crawler}.`);
}
assert.ok(robots.includes("/api/"), "Expected API routes to be disallowed in robots.txt.");
assert.equal((sitemap.match(/<url>/g) || []).length, 1, "Expected only the implemented homepage in sitemap.");
assert.ok(sitemap.includes("/portofolio_"), "Expected portfolio images in sitemap.");
assert.ok(llms.includes("120+"), "Expected the project-count claim in llms.txt.");
for (const name of ["C.Metris", "CMetris", "cmetris", "C Metris"]) {
  assert.ok(llms.includes(name), `Expected brand spelling variant ${name} in llms.txt.`);
}
for (const project of [
  "Hunian Kemang Timur",
  "Residensi Menteng",
  "Suite Senopati",
  "Studio Eksekutif SCBD",
]) {
  assert.ok(html.includes(project), `Expected ${project} in the server-rendered homepage.`);
  assert.ok(llms.includes(project), `Expected ${project} in llms.txt.`);
}
assert.ok(html.includes("Pertanyaan yang Sering Diajukan"), "Expected server-rendered FAQ content.");

console.log("SEO output validation passed.");
