# NOVA Store — Full-Stack E-Commerce

A Next.js App Router e-commerce demo with PostgreSQL, Prisma, password authentication, customer/admin roles, product and inventory management, cart, orders, and a clearly labelled simulated payment flow.

## Requirements
- Node.js 20.9+
- PostgreSQL 14+
- Stripe test account (optional until testing payment)

## 1. Install
```bash
npm install
```

## 2. Configure environment
Copy `.env.example` to `.env` and set:
- `DATABASE_URL`: your local PostgreSQL database connection
- `JWT_SECRET`: a long random secret
- `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- Stripe test keys when ready

Create the database in PostgreSQL:
```sql
CREATE DATABASE fullstack_ecommerce;
```

Example DATABASE_URL:
`postgresql://postgres:YOUR_PASSWORD@localhost:5432/fullstack_ecommerce?schema=public`

## 3. Create tables and seed demo data
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

Demo admin:
- Email: `admin@example.com`
- Password: `Admin@12345`

Change this password and credentials before any public deployment. The seed admin is for local development only.

## 4. Run
```bash
npm run dev
```
Open http://localhost:3000

## 5. Demo payment flow
The checkout offers UPI, Credit/Debit Card, and Net Banking as demonstration choices. Selecting Pay Now creates a PAID order and decrements inventory in a database transaction. It does not contact Razorpay, Stripe, a bank, or any payment provider, and it does not charge money. Describe it as a simulated payment in your project demonstration, not as a live payment gateway integration.

## Promote an account to admin
Registration always creates a CUSTOMER account. To promote a trusted local account, use Prisma Studio:
```bash
npx prisma studio
```
Open the User record and change `role` to `ADMIN`.

## Important notes
- Cart data is stored in the browser's localStorage; order totals and product prices are recalculated from PostgreSQL on the server.
- Stock is reduced atomically when the simulated demo checkout is accepted.
- For production, add rate limiting, email verification, password reset, address/tax/shipping handling, stronger inventory reservation/expiry logic, audit logging, monitoring, and a formal security review.
- Never commit `.env` or expose Stripe secret keys.
