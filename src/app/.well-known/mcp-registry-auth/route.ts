export const dynamic = "force-static";

const AUTH_RECORD = "v=MCPv1; k=ed25519; p=oKfkaAK8ytTNV3TLqscgH6L0Ny4chiQyYlsXyYCxz0c=";

export function GET() {
  return new Response(AUTH_RECORD, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
