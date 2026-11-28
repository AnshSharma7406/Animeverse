import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const webhookUrl = Deno.env.get("N8N_WEBHOOK_URL");
  const headerName = Deno.env.get("N8N_WEBHOOK_HEADER_NAME") || "x-animeverse-secret";
  const webhookSecret = Deno.env.get("N8N_WEBHOOK_SECRET");

  if (!supabaseUrl || !serviceRoleKey || !webhookUrl || !webhookSecret) {
    console.error("Welcome function is missing one or more server-side secrets.");
    return json({ error: "Welcome email automation is not configured." }, 500);
  }

  let payload: { userId?: string; email?: string; username?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const userId = payload.userId?.trim();
  const email = payload.email?.trim().toLowerCase();
  const username = payload.username?.trim() || "Anime Fan";
  if (!userId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "A valid userId and email are required." }, 400);
  }

  // Verify the submitted identity against Supabase Auth. Only a newly created
  // account can trigger the welcome email; browser input alone is not trusted.
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data.user || data.user.email?.toLowerCase() !== email) {
    return json({ error: "Signup user could not be verified." }, 403);
  }

  const createdAt = Date.parse(data.user.created_at);
  if (!Number.isFinite(createdAt) || Date.now() - createdAt > 20 * 60 * 1000) {
    return json({ error: "Welcome email trigger is only available shortly after signup." }, 403);
  }

  if (data.user.app_metadata?.animeverse_welcome_sent_at) {
    return json({ ok: true, alreadySent: true });
  }

  let webhookResponse: Response;
  try {
    webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [headerName]: webhookSecret,
      },
      body: JSON.stringify({ record: { email, username, userId } }),
    });
  } catch (err) {
    console.error("n8n webhook request failed:", err);
    return json({ error: "Could not reach the welcome-email workflow." }, 502);
  }

  if (!webhookResponse.ok) {
    console.error("n8n webhook returned status", webhookResponse.status);
    return json({ error: "The welcome-email workflow returned an error." }, 502);
  }

  // Mark this user after n8n accepts the event, preventing repeat welcome mail
  // from subsequent client retries.
  const { error: updateError } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: {
      ...data.user.app_metadata,
      animeverse_welcome_sent_at: new Date().toISOString(),
    },
  });
  if (updateError) {
    console.error("Could not mark welcome email as sent:", updateError.message);
  }

  return json({ ok: true });
});
