import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, authDatabasePool, isBetterAuthConfigured } from "@/lib/auth";
import { createMarketplaceTask, applyToMarketplaceTask } from "./actions";

export const metadata: Metadata = {
  title: "Task Market | Skiggo",
  description: "Post a task or apply to complete local and remote work on Skiggo.",
};

type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  task_mode: string;
  budget_mode: string;
  budget_minor: number | null;
  created_at: string;
};

export default async function TaskMarketPage() {
  if (!isBetterAuthConfigured()) redirect("/auth/sign-in");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/sign-in?next=%2Ftasks");

  const result = await authDatabasePool.query<Task>(
    `select id, title, description, category, task_mode, budget_mode, budget_minor, created_at
     from public.marketplace_tasks where status = 'open'
     order by created_at desc limit 50`,
  );

  return (
    <main className="task-market-page">
      <header className="task-market-header">
        <Link href="/dashboard" className="task-market-brand">← Back to workspace</Link>
        <span>SKIGGO · TASK MARKET</span>
      </header>
      <section className="task-market-hero">
        <div>
          <span className="task-market-eyebrow">A MARKETPLACE FOR GETTING THINGS DONE</span>
          <h1>Post a task.<br/>Find the right person.</h1>
          <p>Post local errands or remote work, review applications and agree on the work before anyone starts.</p>
        </div>
        <div className="task-market-hero-note"><strong>Built for trust</strong><span>Applicants must complete identity verification before applying. No payment is described as escrow until a compliant payment arrangement is connected.</span></div>
      </section>
      <div className="task-market-layout">
        <section className="task-market-post">
          <span className="task-market-eyebrow">CREATE AN OPPORTUNITY</span>
          <h2>Post a task</h2>
          <form action={createMarketplaceTask} className="task-market-form">
            <label>Task title<input name="title" required minLength={5} maxLength={120} placeholder="e.g. Pick up and deliver a document"/></label>
            <label>What needs to be done?<textarea name="description" required minLength={20} maxLength={4000} rows={5} placeholder="Describe the work, requirements and expected result."/></label>
            <label>Category<select name="category" required defaultValue=""><option value="" disabled>Select a category</option><option value="errands">Errands & shopping</option><option value="delivery">Delivery & pickup</option><option value="home_help">Home help & repairs</option><option value="business_admin">Business & admin</option><option value="technology">Technology</option><option value="creative">Creative work</option><option value="tutoring">Tutoring & learning</option><option value="events">Personal & event assistance</option></select></label>
            <label>Budget type<select name="budgetMode" defaultValue="offers"><option value="offers">Invite applicants to submit offers</option><option value="fixed">Set a fixed budget</option></select></label>
            <label>Fixed budget in naira (only for fixed budget)<input name="budget" type="number" min="1" step="1" placeholder="e.g. 15000"/></label>
            <button type="submit">Publish task</button>
          </form>
        </section>
        <section className="task-market-list">
          <div className="task-market-list-heading"><div><span className="task-market-eyebrow">OPEN OPPORTUNITIES</span><h2>Find a task</h2></div><span>{result.rows.length} open</span></div>
          {result.rows.length ? result.rows.map((task) => (
            <article className="task-market-card" key={task.id}>
              <div className="task-market-card-meta"><span>{task.category.replace(/_/g, " ")}</span><span>{task.task_mode === "remote" ? "Remote" : "Local"}</span></div>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <div className="task-market-card-footer">
                <strong>{task.budget_mode === "fixed" && task.budget_minor ? "₦" + (task.budget_minor / 100).toLocaleString("en-NG") : "Applicants make an offer"}</strong>
                <form action={applyToMarketplaceTask} className="task-market-apply">
                  <input type="hidden" name="taskId" value={task.id}/>
                  <textarea name="proposal" required minLength={20} maxLength={2000} rows={2} placeholder="Explain how you would complete this task."/>
                  {task.budget_mode === "offers" && <input name="proposedAmount" type="number" min="1" step="1" placeholder="Your offer (₦)" required/>}
                  <button type="submit">Apply</button>
                </form>
              </div>
            </article>
          )) : <div className="task-market-empty"><strong>No tasks have been posted yet.</strong><p>When people publish real tasks, they will appear here. You can post the first one above.</p></div>}
        </section>
      </div>
    </main>
  );
}
