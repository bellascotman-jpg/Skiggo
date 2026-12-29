"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, authDatabasePool } from "@/lib/auth";

export async function createMarketplaceTask(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Sign in to post a task.");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const budgetMode = String(formData.get("budgetMode") ?? "offers");
  const amountRaw = String(formData.get("budget") ?? "").trim();
  const amount = amountRaw ? Math.round(Number(amountRaw) * 100) : null;

  if (title.length < 5 || title.length > 120) throw new Error("Task title must be 5–120 characters.");
  if (description.length < 20 || description.length > 4000) throw new Error("Add at least 20 characters describing the task.");
  if (!category) throw new Error("Choose a task category.");
  if (budgetMode !== "fixed" && budgetMode !== "offers") throw new Error("Choose a valid budget type.");
  if (budgetMode === "fixed" && (!amount || !Number.isSafeInteger(amount) || amount < 100)) {
    throw new Error("Enter a valid fixed budget of at least ₦1.");
  }

  await authDatabasePool.query(
    `insert into public.marketplace_tasks
      (poster_id, title, description, category, budget_mode, budget_minor, status)
     values ($1::uuid, $2, $3, $4, $5, $6, 'open')`,
    [session.user.id, title, description, category, budgetMode, budgetMode === "fixed" ? amount : null],
  );

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function applyToMarketplaceTask(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Sign in to apply for a task.");

  const taskId = String(formData.get("taskId") ?? "");
  const proposal = String(formData.get("proposal") ?? "").trim();
  const amountRaw = String(formData.get("proposedAmount") ?? "").trim();
  const amount = amountRaw ? Math.round(Number(amountRaw) * 100) : null;

  if (!/^[0-9a-f-]{36}$/i.test(taskId)) throw new Error("Choose a valid task.");
  if (proposal.length < 20 || proposal.length > 2000) throw new Error("Your proposal must be 20–2,000 characters.");
  if (amountRaw && (!amount || !Number.isSafeInteger(amount) || amount < 100)) throw new Error("Enter a valid proposed amount.");

  const kyc = await authDatabasePool.query(
    "select 1 from public.kyc_submissions where user_id = $1::uuid and status = 'verified' and (expires_at is null or expires_at > now()) limit 1",
    [session.user.id],
  );
  if (kyc.rowCount === 0) throw new Error("Complete identity verification before applying for tasks.");

  const task = await authDatabasePool.query<{ poster_id: string; budget_mode: string; status: string }>(
    "select poster_id, budget_mode, status from public.marketplace_tasks where id = $1::uuid",
    [taskId],
  );
  const target = task.rows[0];
  if (!target || target.status !== "open") throw new Error("This task is no longer accepting applications.");
  if (target.poster_id === session.user.id) throw new Error("You cannot apply to your own task.");
  if (target.budget_mode === "offers" && !amount) throw new Error("This task asks applicants to submit a price.");

  const client = await authDatabasePool.connect();
  let conversationId = "";
  try {
    await client.query("begin");
    const application = await client.query<{ id: string }>(
      `insert into public.task_applications(task_id, applicant_id, proposal, proposed_amount_minor)
       values ($1::uuid, $2::uuid, $3, $4) returning id`,
      [taskId, session.user.id, proposal, amount],
    );
    const conversation = await client.query<{ id: string }>(
      `insert into public.conversations(conversation_type, subject, task_id, created_by)
       values ('task', 'Task application discussion', $1::uuid, $2::uuid) returning id`,
      [taskId, session.user.id],
    );
    conversationId = conversation.rows[0].id;
    await client.query(
      `insert into public.conversation_participants(conversation_id, user_id)
       values ($1::uuid, $2::uuid), ($1::uuid, $3::uuid)`,
      [conversationId, target.poster_id, session.user.id],
    );
    await client.query(
      "update public.task_applications set conversation_id = $2::uuid where id = $1::uuid",
      [application.rows[0].id, conversationId],
    );
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/tasks");
  redirect(`/inbox/${conversationId}`);
}
