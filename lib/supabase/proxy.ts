import { NextResponse, type NextRequest } from "next/server";

export function updateSupabaseSession(_request: NextRequest) {
  // Authentication is handled by Better Auth. Supabase is used only as the
  // Postgres/Data API layer and no longer refreshes or issues login sessions.
  return NextResponse.next();
}
