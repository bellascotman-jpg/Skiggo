"use server";

import { headers } from "next/headers";
import { auth, authDatabasePool } from "@/lib/auth";

export type WorkspaceMode = "customer" | "provider";

export async function changeWorkspaceMode(mode: WorkspaceMode) {
  if (mode !== "customer" && mode !== "provider") {
    return { ok: false as const, error: "Choose a valid workspace." };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { ok: false as const, error: "Your session has expired. Sign in again." };
  }

  const client = await authDatabasePool.connect();
  try {
    await client.query("begin");
    const profile = await client.query(
      "update public.profiles set account_type = $2, updated_at = now() where id = $1::uuid",
      [session.user.id, mode],
    );
    const member = await client.query(
      'update better_auth."user" set "accountType" = $2, "activeRole" = $3, "updatedAt" = now() where id = $1',
      [session.user.id, mode, mode === "provider" ? "professional" : "customer"],
    );

    if (profile.rowCount !== 1 || member.rowCount !== 1) {
      throw new Error("We couldn't update both account records. Please try again.");
    }

    // Role records are separate capabilities; switching workspaces does not
    // erase the member's other roles or business records.
    await client.query(
      `insert into public.member_roles(user_id, role, status)
       values ($1::uuid, $2, 'active')
       on conflict (user_id, role) do update set status = 'active', updated_at = now()`,
      [session.user.id, mode === "provider" ? "professional" : "customer"],
    );

    await client.query("commit");
    return { ok: true as const, mode };
  } catch (error) {
    await client.query("rollback");
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "We couldn't change your workspace. Please try again.",
    };
  } finally {
    client.release();
  }
}
