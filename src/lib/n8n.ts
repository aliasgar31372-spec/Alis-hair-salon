import crypto from "crypto";

export interface N8nLeadPayload {
  event: "lead.created" | "appointment.requested" | "contact.submitted";
  timestamp: string;
  lead: Record<string, unknown>;
}

export async function triggerN8nWebhook(
  payload: N8nLeadPayload
): Promise<{ triggered: boolean; status?: number; reason?: string }> {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl || webhookUrl.trim().length === 0) {
    return { triggered: false, reason: "N8N_WEBHOOK_URL is not configured yet." };
  }

  const secret = process.env.N8N_WEBHOOK_SECRET || "";
  const body = JSON.stringify(payload);
  const signature = secret
    ? crypto.createHmac("sha256", secret).update(body).digest("hex")
    : "";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(secret ? { "X-Webhook-Secret": secret, "X-Webhook-Signature": signature } : {}),
      },
      body,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return { triggered: res.ok, status: res.status };
  } catch (err) {
    clearTimeout(timeout);
    console.error("[n8n] Webhook trigger error:", err);
    return {
      triggered: false,
      reason: err instanceof Error ? err.message : "Failed to reach n8n webhook.",
    };
  }
}
