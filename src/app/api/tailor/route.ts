import { NextResponse } from "next/server";
import { anthropicCompleter, generate } from "@/lib/generate";
import { createRateLimiter, isSameOrigin } from "@/lib/guard";
import { RequestSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const maxDuration = 60;

const limiter = createRateLimiter(5, 60_000);
const MAX_BODY_BYTES = 64_000;

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return fail("Origem não permitida.", 403);
  }
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  if (!limiter.allow(client)) return fail("Muitas requisições. Tente novamente em instantes.", 429);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail("ANTHROPIC_API_KEY não configurada no servidor.", 503);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return fail("Entrada grande demais.", 413);
  }
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return fail("Entrada grande demais.", 413);
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return fail(`Entrada inválida: ${first?.path.join(".") || "corpo"}: ${first?.message ?? ""}`, 400);
  }

  try {
    const complete = anthropicCompleter(apiKey, process.env.ANTHROPIC_MODEL || undefined);
    const report = await generate(complete, parsed.data.profile, parsed.data.job);
    return NextResponse.json(report);
  } catch (error) {
    // Registra só o tipo do erro: nunca o perfil nem a vaga.
    console.error("tailor failed:", error instanceof Error ? error.name : "unknown");
    return fail("Não foi possível gerar o resultado agora.", 502);
  }
}
