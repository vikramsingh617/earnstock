# EarnStock

A local membership and activity app with a virtual wallet and fake-currency plan simulator. **It does not accept or pay real money** — all balances, deposits, withdrawals and returns are virtual demo credits with no cash value, and no bank or UPI transfer occurs.

## Features

- Account registration and sign-in with scrypt password hashing
- HTTP-only expiring sessions, stored as hashes in SQLite
- New accounts start with ₹10,000 of fake demo balance
- Persistent daily-task completion and free membership activation (Starter / Explorer packages)
- Referral links — a referred signup adds a virtual USD 10 reward
- Virtual wallet with deposit/withdrawal forms (₹900 minimum withdrawal) and full history
- Twelve fake-currency plans (₹200–₹50,000); buying a plan deducts fake balance and one simulated 10% return can be claimed every 24 hours per plan
- Payment-method preview (UPI, card, net banking, wallet) — preview only, no real payments
- Separate pages for overview, wallet, plans, tasks, memberships, referrals and activity

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Database:** Prisma 6 with SQLite (`prisma/dev.db`)
- **Styling:** Tailwind CSS 3, Lucide icons
- **Validation:** Zod

## How to Run

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
npm run db:generate
npm run db:setup
npm run dev
```

Open http://localhost:3000 and create an account.

Other scripts: `npm run build`, `npm run start`, `npm run lint` (type-check), `npm run db:migrate`.

## Notes

SQLite is intended for local development and single-instance use. Before any public deployment, move to a managed database and add production rate limits, monitoring and a security review. Connecting a real payment provider would require its own server-side order creation, signature validation, webhook handling and approval process. Do not expose demo credits as real funds.

## Author

**Vikram Singh**
- GitHub: https://github.com/vikramsingh617
- LinkedIn: http://www.linkedin.com/in/vikramsingh617
