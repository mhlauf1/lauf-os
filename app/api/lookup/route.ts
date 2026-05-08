import { NextRequest, NextResponse } from "next/server";
import { promises as dns } from "node:dns";
import { auth } from "@/lib/auth";
import { normalizeDomain } from "@/lib/lookup/normalize";
import {
  detectDnsProvider,
  detectEmailProvider,
  detectHostingProvider,
  detectCmsProvider,
  getRegistrar,
} from "@/lib/lookup/detect";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const domain = normalizeDomain(req.nextUrl.searchParams.get("domain") ?? "");
  if (!domain)
    return NextResponse.json({ error: "domain required" }, { status: 400 });

  const timeout = <T>(p: Promise<T>, ms: number): Promise<T> =>
    Promise.race([
      p,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), ms),
      ),
    ]);

  const [nsR, mxR, txtR, regR, httpR] = await Promise.allSettled([
    timeout(dns.resolveNs(domain), 5000),
    timeout(dns.resolveMx(domain), 5000),
    timeout(dns.resolveTxt(domain), 5000),
    getRegistrar(domain),
    fetch(`https://${domain}`, {
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
    }),
  ]);

  const ns = nsR.status === "fulfilled" ? nsR.value : [];
  const mx =
    mxR.status === "fulfilled" ? mxR.value.map((r) => r.exchange) : [];
  const txt = txtR.status === "fulfilled" ? txtR.value.flat() : [];

  const headers: Record<string, string> = {};
  let html = "";
  if (httpR.status === "fulfilled" && httpR.value.ok) {
    httpR.value.headers.forEach((v, k) => (headers[k] = v));
    try {
      const bodyTimeout = new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error("body timeout")), 3000),
      );
      html = (await Promise.race([httpR.value.text(), bodyTimeout])).slice(
        0,
        50_000,
      );
    } catch {}
  }

  return NextResponse.json({
    domain,
    dnsProvider: detectDnsProvider(ns),
    domainRegistrar: regR.status === "fulfilled" ? regR.value : null,
    emailProvider: detectEmailProvider(mx),
    hostingProvider: detectHostingProvider(headers),
    cmsProvider: detectCmsProvider(txt, html),
    raw: { ns, mx, txt, headers },
  });
}
