# Getting Started with Capibridge

## Prerequisites

- Node.js 18+
- PostgreSQL 15+
- npm or yarn

## Installation

### 1. Clone Repository

```bash
git clone [https://github.com/yourusername/capibridge.git](https://github.com/yourusername/capibridge.git)
cd capibridge
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/capibridge
STRIPE_SECRET_KEY=sk_test_xxx
RESEND_API_KEY=re_xxx
```

### 4. Run Database Migrations

```bash
npm run db:migrate
```

### 5. Start Development Server

```bash
npm run dev
```

Open https://capibridge.fyi

## First Steps

1. **Create Account** - Sign up at `/signup`
2. **Create Project** - Add your first project
3. **Add Webhook** - Configure webhook recovery
4. **Setup Monitoring** - Add API monitors
5. **Configure Alerts** - Set up notifications

## Next Steps

- [Webhook Recovery Guide](webhooks.md)
- [API Monitoring Guide](monitoring.md)
- [Contract Watch Guide](contract-watch.md)
