import { NextResponse } from "next/server";
import { parseInferencePayload, runMasaratInference } from "@/lib/api/masaratContracts";

const ALLOWED_ORIGIN_RE = /^https:\/\/([a-z0-9-]+\.)?alrehla\.app$/i;

function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (origin && ALLOWED_ORIGIN_RE.test(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(request: Request) {
  const headers = getCorsHeaders(request);

  try {
    const body = await request.json();
    const payload = parseInferencePayload(body);
    const result = runMasaratInference(payload);

    return NextResponse.json(
      {
        ok: true,
        data: result,
      },
      {
        status: 200,
        headers,
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown inference error.";

    return NextResponse.json(
      {
        ok: false,
        error: message,
      },
      {
        status: 400,
        headers,
      }
    );
  }
}
