# AnimeVerse → Supabase Auth → n8n welcome email

The signup page now invokes the `animeverse-welcome` Supabase Edge Function after
Supabase successfully creates a new account. The Edge Function verifies the user
with Supabase Admin, calls the existing n8n production webhook, and keeps the
n8n Header Auth secret on the server. It does not alter the login/signup UI or
Supabase authentication flow.

## 1. Deploy the Edge Function

Deploy `supabase/functions/animeverse-welcome/index.ts` to the **same Supabase
project** used by AnimeVerse. You can deploy it using the Supabase CLI from the
project root:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy animeverse-welcome --no-verify-jwt
```

`--no-verify-jwt` is required because Supabase email-confirmation signup may not
have an authenticated session yet. The function independently verifies the
submitted user ID and email against Supabase Auth and only permits a recent
signup to trigger the email.

## 2. Add Edge Function secrets

In Supabase Dashboard → Edge Functions → Secrets (or use `supabase secrets set`),
set these values. Never add the n8n secret to `.env.local` or any `VITE_` variable.

- `N8N_WEBHOOK_URL` = your n8n **Production URL** ending in `/webhook/animeverse-welcome`
- `N8N_WEBHOOK_HEADER_NAME` = `x-animeverse-secret` (the header name configured in your n8n Header Auth credential)
- `N8N_WEBHOOK_SECRET` = the exact secret value from that n8n Header Auth credential

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge
Functions automatically. If your environment does not provide them automatically,
add them as Edge Function secrets from your project's API settings; keep the
service-role key server-side only.

## 3. Confirm the n8n workflow

- Webhook method: `POST`
- Path: `animeverse-welcome`
- Authentication: your existing Header Auth credential
- Send an Email → To Email expression:

```javascript
{{ $json.body.record.email }}
```

The Edge Function posts `{ "email": "...", "username": "...", "userId": "..." }`.
In n8n Webhook output, these fields should appear under `body`.

Keep the workflow **Published/Active** and use the Production URL, not the Test
URL. The workflow's successful execution should appear when a new account signs
up.

## 4. Test

1. Deploy the function and set its secrets.
2. Publish/activate the n8n workflow.
3. Sign up using a genuinely new email address on AnimeVerse.
4. Check n8n → Executions and the recipient's inbox/spam folder.

A welcome email is sent once per newly created Supabase user. The signup itself
continues to succeed if the email service is temporarily unavailable; inspect
the browser console and Edge Function logs if the n8n execution is missing.
