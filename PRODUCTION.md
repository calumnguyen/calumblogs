# Production configuration

Set these variables for the deployment. Use separate credentials and storage for preview environments that send email.

| Variable | What depends on it |
| --- | --- |
| `AUTH_SECRET` | Signs and verifies visitor sessions, magic keys, and mailing-list links. Production refuses signing and verification without it. Keep the signing secret stable for existing links, including perpetual unsubscribe links. |
| `KV_REST_API_URL` and `KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` | Stores crush settings and letters, subscribers, visibility switches, send attempts and history, and shared limits. Without Redis, the crush corner stays closed, subscriber operations and newsletter sends fail, and story images cannot verify visibility. Give the application credentials that can run the read, write, and Lua commands it uses. |
| `RESEND_API_KEY` | Sends sign-in keys, subscription confirmations, and newsletters. Those emails cannot go out without it. |
| `MAIL_FROM` | Sets the From address on a Resend-verified domain. Publish the domain's SPF and DKIM records and configure DMARC. Production email sending is disabled without a From address. |
| `AUTHOR_EMAIL` | Selects the author sign-in address and the recipient of test newsletters. Without it, both default to Calum's built-in address. |
| `NEXT_PUBLIC_SITE_URL` | Sets the canonical public HTTPS origin for email links and shared URLs. Without it, these API routes derive links from the request host, which can lead people to a preview or proxy hostname. |
| `ADMIN_WRITE_PASSWORD` | Enables the author passcode sign-in when mail is unconfigured. Without it, that recovery path is unavailable. With working email, the author signs in by magic key. It does not sign tokens in production. |

On Vercel, subscription and crush limits prefer the platform's `x-real-ip`. A self-hosted deployment needs a trusted ingress that overwrites that header and blocks direct access to the app. Subscription confirmations issued before this change have no timestamp and retain their original validity. New confirmations expire after seven days.

## Newsletter delivery

The server derives a letter ID from the normalized letter, the author address, and whether the send is a test. Identical successful sends reuse the recorded result for 24 hours. An interrupted or zero-acceptance attempt can retry for 23 hours with the same ordered audience, sender, origin, and Resend batch keys. Past that cutoff, or if those inputs change, reconcile the attempt with Resend before resetting its Redis record or sending a replacement. An accepted partial send records the number accepted and the number attempted. Review the provider's results before any manual resend, since a timeout can leave acceptance unknown.

At about 2,000 recipients, move delivery to a durable queue before the request can run out of its 60-second budget. The worker needs a stable recipient plan, opt-out checks before delivery, persisted batch outcomes, provider idempotency keys, retry backoff for rate limits and transient failures, and an operator view for incomplete sends.
