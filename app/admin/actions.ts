"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateLeadStatus } from "@/lib/admin-data";
import { LEAD_STATUSES, LeadStatus } from "@/lib/sheets";

export async function saveLeadStatus(formData: FormData) {
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as LeadStatus;
  const notes = String(formData.get("notes") || "").slice(0, 5000);
  const back = String(formData.get("back") || "/admin/leads");
  const safeBack = back.startsWith("/admin") ? back : "/admin/leads";

  if (!id || !LEAD_STATUSES.includes(status)) {
    redirect(withParam(safeBack, "error", "Invalid update"));
  }
  const { error } = await updateLeadStatus(id, status, notes);
  revalidatePath("/admin", "layout");
  redirect(withParam(safeBack, error ? "error" : "saved", error || id));
}

function withParam(path: string, key: string, value: string) {
  const url = new URL(path, "http://x");
  url.searchParams.delete("saved");
  url.searchParams.delete("error");
  url.searchParams.set(key, value);
  return `${url.pathname}${url.search}`;
}
