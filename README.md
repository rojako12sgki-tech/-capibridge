# Capibridge - API Integration Infrastructure

[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)]()
[![Coverage](https://img.shields.io/badge/coverage-85%25-brightgreen)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

The infrastructure layer for API integrations. Build, monitor, and scale with confidence.

## 🚀 Features

- **Webhook Recovery**: Never lose webhook events again
- **API Monitoring**: Monitor API health and performance
- **Contract Watch**: Detect breaking changes in API schemas
- **Replay Queue**: Retry failed events automatically
- **Multi-Channel Alerts**: Slack, Discord, Telegram, Email
- **Credits System**: Pay-as-you-go pricing

## 📦 Quick Start

```bash
# Clone
git clone [https://github.com/yourusername/capibridge.git](https://github.com/yourusername/capibridge.git)
cd capibridge

# Install
npm install

# Setup environment
cp .env.example .env.local

# Run migrations
npm run db:migrate

# Start dev server
npm run dev
```

## 🌐 Available Pages

- `/` - Home
- `/signup`, `/login` - Auth
- `/dashboard` - Overview
- `/webhooks` - Webhook management
- `/monitoring` - API monitoring
- `/contract-watch` - Contract changes
- `/incidents` - Incident tracking
- `/replay-queue` - Failed events
- `/pricing` - Plans
- `/docs` - Documentation

## 📚 Documentation

- [Getting Started](docs/getting-started.md)
- [Webhook Recovery](docs/webhooks.md)
- [API Monitoring](docs/monitoring.md)
- [Contract Watch](docs/contract-watch.md)
- [Integrations](docs/integrations.md)
- [Templates](docs/templates.md)
- [Billing](docs/billing.md)
- [API Reference](docs/api.md)

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, PostgreSQL, Redis
- **Integrations**: Stripe, Resend, Slack, Discord, Telegram
- **Testing**: Jest, React Testing Library
- **Deployment**: Vercel, Docker

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

## 🚢 Deployment

### Vercel

```bash
npm i -g vercel
vercel
```

### Docker

```bash
docker-compose up -d
```

## 📄 License

MIT License

## 🙏 Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md)
