import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth, authDatabasePool, isBetterAuthConfigured } from "@/lib/auth";
import { sendMessage } from "./actions";

export const metadata: Metadata = { title: "Messages | Skiggo" };

type Conversation = { id: string; subject: string | null; conversation_type: string; last_message_at: string | null };
type Message = { id: string; sender_id: string; body: string; created_at: string };

export default async function InboxConversationPage({ params }: { params: Promise<{ id: string }> }) {
  if (!isBetterAuthConfigured()) redirect("/auth/sign-in");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/sign-in?next=%2Finbox");

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const conversationResult = await authDatabasePool.query<Conversation>(
    `select c.id, c.subject, c.conversation_type, c.last_message_at
     from public.conversations c
     join public.conversation_participants p on p.conversation_id = c.id
     where c.id = $1::uuid and p.user_id = $2::uuid limit 1`,
    [id, session.user.id],
  );
  const conversation = conversationResult.rows[0];
  if (!conversation) notFound();

  const messagesResult = await authDatabasePool.query<Message>(
    `select id, sender_id, body, created_at from public.messages
     where conversation_id = $1::uuid and deleted_at is null
     order by created_at asc limit 300`,
    [id],
  );

  return (
    <main className="inbox-page">
      <header className="inbox-header"><Link href="/dashboard">← Workspace</Link><strong>SKIGGO MESSAGES</strong><Link href="/inbox">All conversations</Link></header>
      <section className="inbox-thread">
        <div className="inbox-thread-heading"><span>PRIVATE CONVERSATION · {conversation.conversation_type.toUpperCase()}</span><h1>{conversation.subject || "Conversation"}</h1><p>Keep task and service discussions inside Skiggo. Never share passwords or payment credentials in chat.</p></div>
        <div className="inbox-messages">
          {messagesResult.rows.length ? messagesResult.rows.map((message) => (
            <article className={message.sender_id === session.user.id ? "inbox-message is-mine" : "inbox-message"} key={message.id}>
              <p>{message.body}</p><time>{new Date(message.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</time>
            </article>
          )) : <div className="inbox-empty">This conversation is open. Send a message to start the discussion.</div>}
        </div>
        <form action={sendMessage} className="inbox-compose">
          <input type="hidden" name="conversationId" value={id}/>
          <textarea name="body" required maxLength={10000} rows={3} placeholder="Write a message…"/>
          <button type="submit">Send message</button>
        </form>
      </section>
    </main>
  );
}
