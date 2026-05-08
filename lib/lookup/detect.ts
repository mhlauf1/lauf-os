export function detectDnsProvider(ns: string[]): string | null {
  const j = ns.join(" ").toLowerCase();
  if (j.includes("cloudflare")) return "Cloudflare";
  if (j.includes("awsdns")) return "AWS Route 53";
  if (j.includes("vercel-dns")) return "Vercel";
  if (j.includes("registrar-servers") || j.includes("dnsowl"))
    return "Namecheap";
  if (j.includes("dnsimple")) return "DNSimple";
  if (j.includes("digitalocean")) return "DigitalOcean";
  if (j.includes("netlify")) return "Netlify";
  if (j.includes("googledomains") || j.includes("domains.google"))
    return "Google Domains";
  if (j.includes("domaincontrol")) return "GoDaddy";
  return ns[0] ?? null;
}

export function detectEmailProvider(mx: string[]): string | null {
  const j = mx.join(" ").toLowerCase();
  if (j.includes("google") || j.includes("googlemail"))
    return "Google Workspace";
  if (j.includes("outlook") || j.includes("protection.outlook"))
    return "Microsoft 365";
  if (j.includes("zoho")) return "Zoho Mail";
  if (j.includes("improvmx")) return "ImprovMX";
  if (j.includes("fastmail") || j.includes("messagingengine"))
    return "Fastmail";
  if (j.includes("mailgun")) return "Mailgun";
  if (j.includes("sendgrid")) return "SendGrid";
  return mx[0] ?? null;
}

export function detectHostingProvider(
  headers: Record<string, string>,
): string | null {
  const server = (headers["server"] ?? "").toLowerCase();
  if (headers["x-vercel-id"] || server.includes("vercel")) return "Vercel";
  if (headers["x-nf-request-id"]) return "Netlify";
  if (headers["x-github-request-id"]) return "GitHub Pages";
  if (headers["x-amz-cf-id"]) return "AWS CloudFront";
  if (server.includes("cloudflare"))
    return "Cloudflare (proxy — origin hidden)";
  if (server) return server;
  return null;
}

export function detectCmsProvider(
  txt: string[],
  html: string,
): string | null {
  const blob = (txt.join(" ") + " " + html).toLowerCase();
  if (blob.includes("wp-content") || blob.includes("wordpress"))
    return "WordPress";
  if (blob.includes("cdn.shopify")) return "Shopify";
  if (blob.includes("webflow")) return "Webflow";
  if (blob.includes("squarespace")) return "Squarespace";
  if (blob.includes("framer.com")) return "Framer";
  if (blob.includes("ghost.org")) return "Ghost";
  if (blob.includes("sanity")) return "Sanity";
  if (blob.includes("contentful")) return "Contentful";
  return null;
}

export async function getRegistrar(domain: string): Promise<string | null> {
  try {
    const res = await fetch(`https://rdap.org/domain/${domain}`, {
      headers: { Accept: "application/rdap+json" },
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const reg = data.entities?.find((e: any) =>
      e.roles?.includes("registrar"),
    );
    const fn = reg?.vcardArray?.[1]?.find((v: any[]) => v[0] === "fn");
    return fn?.[3] ?? null;
  } catch {
    return null;
  }
}
