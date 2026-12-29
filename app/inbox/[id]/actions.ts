"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth, authDatabasePool } from "@/lib/auth";

export async function sendMessage(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Sign in to send a message.");

  const conversationId = String(formData.get("conversationId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(conversationId)) throw new Error("Invalid conversation.");
  if (!body || body.length > 10000) throw new Error("Message must contain 1–10,000 characters.");

  const participant = await authDatabasePool.query(
    "select 1 from public.conversation_participants where conversation_id = $1::uuid and user_id = $2::uuid limit 1",
    [conversationId, session.user.id],
  );
  if (participant.rowCount === 0) throw new Error("You are not a participant in this conversation.");

  const client = await authDatabasePool.connect();
  try {
    await client.query("begin");
    await client.query(
      "insert into public.messages(conversation_id, sender_id, body) values ($1::uuid, $2::uuid, $3)",
      [conversationId, session.user.id, body],
    );
    await client.query(
      "update public.conversations set last_message_at = now() where id = $1::uuid",
      [conversationId],
    );
    await client.query(
      `insert into public.app_notifications(user_id, event_key, title, body, action_url)
       select p.user_id, 'new_message', 'New message', $2, $3
       from public.conversation_participants p
       where p.conversation_id = $1::uuid and p.user_id <> $4::uuid`,
      [conversationId, body.slice(0, 180), `/inbox/${conversationId}`, session.user.id],
    );
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
  revalidatePath(`/inbox/${conversationId}`);
  revalidatePath("/inbox");
}
