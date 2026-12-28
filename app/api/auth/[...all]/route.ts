import { auth, isBetterAuthConfigured } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const runtime = "nodejs";
const handlers = toNextJsHandler(auth);

function unavailable() {
  return Response.json(
    { message: "Skiggo authentication is not configured yet." },
    { status: 503 },
  );
}

export async function GET(request: Request) {
  if (!isBetterAuthConfigured()) return unavailable();
  return handlers.GET(request);
}

export async function POST(request: Request) {
  if (!isBetterAuthConfigured()) return unavailable();
  return handlers.POST(request);
}
