import { agentSkillsIndexResponse } from "@/lib/seo/well-known";

export const dynamic = "force-static";

export async function GET() {
  return agentSkillsIndexResponse();
}
