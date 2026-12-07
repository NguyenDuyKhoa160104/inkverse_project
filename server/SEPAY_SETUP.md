# SePay reader top-ups

Set these server environment values without committing the actual API key:

- `SEPAY_API_KEY`: the same API Key configured for the SePay webhook.
- `SEPAY_BANK_CODE`: bank code accepted by VietQR, such as `VCB`.
- `SEPAY_BANK_ACCOUNT`: the receiving account number selected in SePay.
- `SEPAY_ACCOUNT_NAME`: optional account holder name shown beside the QR.
- `WRITER_REVENUE_PERCENT=80`: writer share of chapter sale value; the platform keeps 20%.

Create an active SePay webhook with incoming transfers only, JSON request body, API Key authentication, the `IV` payment-code prefix, and retries enabled for non-2xx responses. Point it to:

`https://<public-domain>/api/reader/topups/sepay-webhook`

Use the same API Key as `SEPAY_API_KEY`. Configure the webhook to monitor the receiving bank account. The server accepts only incoming transfers with a matching order code and exact package amount. Duplicate SePay transaction IDs are idempotent.

The reader checkout QR is generated from the receiving bank details and contains the exact amount plus a unique order code. The account must receive SePay-synchronized bank transactions; SePay's documentation notes that static NAPAS QR transactions do not trigger webhooks.
