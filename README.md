# EarnStock

A local membership and activity app built with Next.js, Prisma and SQLite. It includes a virtual wallet and fake-currency plan simulator; it does not accept or pay real money.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:setup
npm run dev
```

Open http://localhost:3000 and create an account. New accounts start with INR 10,000 of fake demo balance. The SQLite database is stored at `prisma/dev.db`.

## Included features

- Account registration and sign-in with scrypt password hashing
- HTTP-only expiring sessions stored as hashes in SQLite
- Persistent task completion and free membership activation
- Referral links; a referred signup adds a virtual USD 10 reward
- Virtual wallet with deposit and withdrawal forms; INR 900 minimum withdrawal
- Wallet history for deposits, withdrawals, plan purchases and simulated returns
- Local demo-credit buttons for adding fake balance
- Twelve fake-currency plans, INR 200 to INR 50,000
- Buying a plan deducts fake balance; one simulated 10% return can be claimed every 24 hours per plan
- Payment method preview with UPI, card, net banking and wallet options
- Separate overview, wallet, plans, tasks, memberships, referrals and activity pages

All balances and returns are virtual and have no cash value. Wallet deposits and withdrawals only change fake demo credits. No bank or UPI transfer occurs. Demo-credit additions are intended for the local project preview.

## Deploying

SQLite is intended for local development and single-instance use. Before a public deployment, move to a managed database, add production rate limits and monitoring, and review account security. Connecting a payment provider requires its own server-side order creation, signature validation, webhook handling, credentials and approval process. Do not expose demo credits as real funds.
