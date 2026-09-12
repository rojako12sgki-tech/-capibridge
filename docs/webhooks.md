# Webhook Recovery Guide

## Overview

Capibridge automatically recovers failed webhook events with:

- Automatic retries with exponential backoff
- Idempotency handling
- Replay queue for manual recovery
- Multi-channel failure alerts

## Creating a Webhook

### Via Dashboard

1. Go to `/webhooks`
2. Click "Add Webhook"
3. Fill in:
   - Name
   - Source (e.g., stripe.com)
   - Destination URL
   - Signature type
   - Retry policy

### Via API

```bash
POST /api/webhooks
{
  "name": "Stripe Payments",
  "source": "stripe.com",
  "destination_url": "[https://myapp.com/webhooks/stripe](https://myapp.com/webhooks/stripe)",
  "signature_type": "hmac_sha256",
  "signature_secret": "whsec_xxx",
  "retry_policy": {
    "max_attempts": 3,
    "backoff": "exponential"
  }
}
```

## How It Works

1. **Receive** - Capibridge receives webhook from source
2. **Verify** - Validates signature
3. **Store** - Saves event to database
4. **Deliver** - Sends to your destination
5. **Retry** - Retries on failure (3 attempts)
6. **Replay** - Moves to replay queue if all retries fail

## Retry Policy

Default retry schedule:

- Attempt 1: Immediate
- Attempt 2: +1 minute
- Attempt 3: +4 minutes
- Attempt 4: +15 minutes

## Replay Queue

Failed events go to replay queue where you can:

- View payload
- Retry manually
- Retry in bulk
- Export events
- Delete events

## Best Practices

1. **Idempotency** - Handle duplicate events
2. **Fast Response** - Respond with 200 OK quickly
3. **Validate Signatures** - Always verify signatures
4. **Monitor Failures** - Set up alerts
5. **Keep Logs** - Log all webhook events

## Troubleshooting

### Webhooks Not Delivered

- Check destination URL
- Verify SSL certificate
- Check firewall rules
- Review logs in dashboard

### High Failure Rate

- Review error messages
- Check destination uptime
- Increase timeout
- Add retry logic on your end

## Examples

### Node.js

```javascript
app.post('/webhooks/stripe', (req, res) => {
  const sig = req.headers['stripe-signature'];

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    // Handle event
    handleWebhookEvent(event);

    res.json({ received: true });
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});
```

### Python

```python
@app.route('/webhooks/stripe', methods=['POST'])
def stripe_webhook():
    payload = request.data
    sig_header = request.headers.get('Stripe-Signature')

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, webhook_secret
        )
        handle_event(event)
        return jsonify({'received': True})
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
```
