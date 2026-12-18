import { createHash } from "node:crypto";
import { SKILL_DESCRIPTION, skillMarkdown } from "@/lib/skill";

const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
};

export async function agentSkillsIndexResponse() {
  const md = await skillMarkdown();
  const digest = `sha256:${createHash("sha256").update(md, "utf8").digest("hex")}`;
  const payload = {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: "uipolish",
        type: "skill-md",
        description: SKILL_DESCRIPTION,
        url: "/.well-known/agent-skills/uipolish/SKILL.md",
        digest,
      },
    ],
  };
  return new Response(JSON.stringify(payload, null, 2) + "\n", { headers: HEADERS });
}
