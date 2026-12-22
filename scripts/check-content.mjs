// Runs without native binaries, so it works on machines where `astro build` cannot.
// Catches the frontmatter errors that fail the Cloudflare build: an unquoted ": " inside
// an FAQ answer turns the answer into a nested mapping and breaks the content schema.
import { readFileSync, readdirSync } from "node:fs";
import YAML from "yaml";

const DIRS = ["src/content/articles", "src/content/pillars", "src/content/tools"];
const problems = [];

for (const dir of DIRS) {
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".mdx"))) {
    const path = `${dir}/${file}`;
    const match = readFileSync(path, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) {
      problems.push(`${path}: no frontmatter`);
      continue;
    }
    const doc = YAML.parseDocument(match[1]);
    for (const error of doc.errors) {
      problems.push(`${path}: ${error.message.split("\n")[0]}`);
    }
    const data = doc.toJSON() ?? {};
    if (typeof data.title === "string" && data.title.length > 70) {
      problems.push(`${path}: title is ${data.title.length} characters (max 70)`);
    }
    if (typeof data.heading === "string" && data.heading.length > 90) {
      problems.push(`${path}: heading is ${data.heading.length} characters (max 90)`);
    }
    if (
      typeof data.description === "string" &&
      (data.description.length < 50 || data.description.length > 160)
    ) {
      problems.push(`${path}: description is ${data.description.length} characters (50-160)`);
    }
    if (typeof data.verdict === "string" && (data.verdict.length < 10 || data.verdict.length > 200)) {
      problems.push(`${path}: verdict is ${data.verdict.length} characters (10-200)`);
    }
    for (const item of data.faq ?? []) {
      if (typeof item?.question !== "string" || typeof item?.answer !== "string") {
        problems.push(`${path}: FAQ "${String(item?.question).slice(0, 60)}" did not parse as text`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`Content check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Content check passed.");
