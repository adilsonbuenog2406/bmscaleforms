import type { LeadFormSubmission } from "@/components/LeadForm";

export interface CreateLeadPayload extends LeadFormSubmission {
  whatsappUrl: string;
  specialistUrl: string;
  sourcePage: string;
}

export async function createLead(payload: CreateLeadPayload) {
  const response = await fetch("/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "Não foi possível salvar seus dados no momento.");
  }

  return await response.json();
}
