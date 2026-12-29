import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, authDatabasePool, isBetterAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = { title: "Inbox | Skiggo" };

type InboxItem = { id: string; subject: string | null; conversation_type: string; last_message_at: string | null; latest_message: string | null };

export default async function InboxPage() {
  if (!isBetterAuthConfigured()) redirect("/auth/sign-in");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/sign-in?next=%2Finbox");
  const result = await authDatabasePool.query<InboxItem>(
    `select c.id, c.subject, c.conversation_type, c.last_message_at,
      (select m.body from public.messages m where m.conversation_id = c.id and m.deleted_at is null order by m.created_at desc limit 1) as latest_message
     from public.conversations c
     join public.conversation_participants p on p.conversation_id = c.id
     where p.user_id = $1::uuid
     order by c.last_message_at desc nulls last, c.created_at desc limit 100`,
    [session.user.id],
  );
  return (
    <main className="inbox-page">
      <header className="inbox-header"><Link href="/dashboard">← Workspace</Link><strong>SKIGGO MESSAGES</strong><span>Private conversations</span></header>
      <section className="inbox-thread">
        <div className="inbox-thread-heading"><span>YOUR CONVERSATIONS</span><h1>Inbox</h1><p>Task and service discussions stay connected to your Skiggo account.</p></div>
        <div className="inbox-list">
          {result.rows.length ? result.rows.map((item) => (
            <Link href={`/inbox/${item.id}`} className="inbox-list-item" key={item.id}>
              <span><strong>{item.subject || "Conversation"}</strong><small>{item.latest_message || "No messages yet"} · {item.conversation_type}</small></span>
              <span>Open →</span>
            </Link>
          )) : <div className="task-market-empty"><strong>Your inbox is empty.</strong><p>When you apply for a task or start a supported service conversation, your messages will appear here.</p></div>}
        </div>
      </section>
    </main>
  );
}
