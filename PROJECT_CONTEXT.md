# VaultGuard Project Context

_Last updated: 2026-12-26_

## Project Overview

VaultGuard is a portfolio/demo online banking interface built to resemble the visual structure of a modern fintech dashboard. It is **not a real bank or payment processor** and must not represent balances or transactions as regulated financial services. The project includes a public marketing page, Supabase authentication, protected dashboard routes, accounts, transactions, cards, loans, profile settings, and notifications.

## Tech Stack

- Next.js 16.5.3, App Router
- React 19.3.1
- Tailwind CSS 4.3.3
- TypeScript 5
- Supabase JS and `@supabase/ssr` 0.12.7
- Lucide React 0.468
- ESLint 9.39.5 with `eslint-config-next` 16.5.3
- npm
- Vercel deployment

### Environment variables

Only variable names are listed here. Do not commit values or keys.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

Local development uses `.env.local`. Vercel variables must be configured separately for Production and optionally Preview/Development. Supabase publishable keys are intended for browser use; never commit service-role keys.

## Folder Structure

```text
src/app/
  page.tsx                     Public marketing/landing page
  layout.tsx                   Root layout and metadata
  auth/
    login/page.tsx             Public login
    signup/page.tsx            Public five-step signup
    callback/page.tsx          Public Supabase email verification callback
    forgot-password/page.tsx   Public password reset request
    reset-password/page.tsx    Public password update after reset
  dashboard/
    layout.tsx                 Protected dashboard layout
    page.tsx                   Protected overview
    accounts/page.tsx          Protected account management
    transactions/page.tsx      Protected transaction history and transfer UI
    cards/page.tsx             Protected virtual cards
    loans/page.tsx             Protected loan management
    settings/page.tsx          Protected profile/preferences

src/components/
  Logo.tsx
  DashboardShell.tsx
  AccountsClient.tsx
  CardsClient.tsx
  LoansClient.tsx
  TransactionsClient.tsx
  Toast.tsx

src/lib/
  supabase.ts                  Legacy browser client; migrate new code away as needed
  supabase-browser.ts          Cookie-aware browser client via @supabase/ssr
  supabase-server.ts           Server client via @supabase/ssr

proxy.ts                       Protects /dashboard and redirects authenticated users from login
supabase/migrations/
  202612230001_vaultguard.sql  Base tables, RLS, signup trigger
  202612240001_complete_actions.sql  Notifications, settings columns, RPC functions
  202612250001_three_default_accounts.sql  Provisioning of three default accounts for new users
  202612260001_authenticated_table_grants.sql  Authenticated table privileges; RLS still filters rows
  202612260001_authenticated_table_grants.sql  Grants authenticated CRUD privileges; RLS still enforces user isolation
  202612260002_transfer_requests.sql  Transfer beneficiary metadata, RLS and pending transfer request RPC
vercel.json                    Next.js framework/build configuration
PROJECT_CONTEXT.md             Living project handoff document
```

## Route Protection

Public routes:

- `/`
- `/auth/login`
- `/auth/signup`
- `/auth/callback`
- `/auth/forgot-password`
- `/auth/reset-password`

Protected routes:

- `/dashboard`
- `/dashboard/accounts`
- `/dashboard/transactions`
- `/dashboard/cards`
- `/dashboard/loans`
- `/dashboard/settings`

Protection is enforced by `proxy.ts` and the protected dashboard layout. The layout calls `getUser()` on the server and defers the authenticated dashboard subtree to request-time with `connection()` inside Suspense; don't rely on client-only access checks.

## Supabase Architecture

### Core tables

`profiles`

- `id` UUID, primary key, references `auth.users(id)` ON DELETE CASCADE
- `full_name`, `email`, `phone`, `date_of_birth`, `gender`, `employment_status`
- `country`, `region`, `address`, `apartment`, `account_type`, `avatar_initials`
- `theme`, `email_notifications`, `transaction_alerts`
- `created_at`, `updated_at`

`accounts`

- `id` UUID primary key
- `user_id` UUID, references `auth.users(id)` ON DELETE CASCADE
- `name`, `nickname`, `currency`, `account_number`
- `available_balance`, `status`, `created_at`

`transactions`

- `id` UUID primary key
- `user_id` UUID, references `auth.users(id)` ON DELETE CASCADE
- `account_id` references `accounts(id)`
- `reference`, `description`, `method`, `status`, `amount`, `created_at`

`cards`

- `id` UUID primary key
- `user_id` UUID, references `auth.users(id)` ON DELETE CASCADE
- `name`, `card_number`, `card_type`, `status`
- `expiry_month`, `expiry_year`, `cvv`, `created_at`

`loans`

- `id` UUID primary key
- `user_id` UUID, references `auth.users(id)` ON DELETE CASCADE
- `destination_account_id` references `accounts(id)`
- `loan_number`, `amount`, `interest_rate`, `due_date`, `status`, `created_at`

`beneficiaries`

- `id` UUID primary key
- `user_id` UUID, references `auth.users(id)` ON DELETE CASCADE
- `name`, `account_number`, `bank_name`, `created_at`

`notifications`

- `id` UUID primary key
- `user_id` UUID, references `auth.users(id)` ON DELETE CASCADE
- `title`, `message`, `read`, `created_at`

### RLS

RLS is enabled on all application tables. Policies use `auth.uid() = user_id` except `profiles`, which uses `auth.uid() = id`. Queries must continue to filter by `user_id` in application code where practical, even when RLS is enabled.

### Signup trigger

The migration creates `public.handle_new_user()` and attaches `on_auth_user_created` to `auth.users`. A new signup creates:

- A profile row
- A USD checking account
- An AED business wallet
- An ALL savings account, provisioned for new users and backfilled for existing users by `202612250001_three_default_accounts.sql`

Run all five SQL migration files in the Supabase SQL Editor in chronological order. The three-default-account migration preserves existing balances and inserts missing default accounts. The transfer-request migration adds beneficiary-linked pending transfer requests and validates available balance without debiting it.

Run `202612260001_authenticated_table_grants.sql` after the table migrations if a signed-in query reports `permission denied for table accounts` or another application table. PostgreSQL table grants are required in addition to RLS; grants permit table operations while RLS continues to limit rows to the authenticated user.

### RPC functions

- `add_account(p_name, p_currency)`
- `delete_account(p_account_id)`
- `create_card(p_name, p_card_type)`
- `set_card_status(p_card_id, p_status)`
- `apply_loan(p_destination_account_id, p_amount, p_interest_rate)`
- `transfer_funds(p_source_account_id, p_destination_account_number, p_amount, p_description)`
- `request_beneficiary_transfer(p_source_account_id, p_beneficiary_id, p_amount, p_description, p_transfer_type)` validates ownership, active source account, balance after pending reservations, and creates a pending transaction without debiting balances.

Financial balance mutations must use the atomic `transfer_funds` RPC with `FOR UPDATE` locking. Do not update balances directly from the browser.

## Built So Far

- [x] Public VaultGuard landing page
- [x] Custom VaultGuard logo and shared visual styling
- [x] Multi-step signup with personal, address, account, security, and review fields
- [x] Supabase login, signup, email callback, password reset request/update pages
- [x] Protected dashboard shell and sidebar/navigation
- [x] Dashboard overview
- [x] Accounts, transactions, cards, and loans pages
- [x] Supabase shared tables and RLS
- [x] New-user profile and starter account trigger
- [x] Supabase RPC definitions for account/card/loan/transfer actions
- [x] Functional account/card/loan/transfer/settings components added
- [x] Loading, validation, modal, toast, search/filter, copy, delete, freeze, and logout interactions added
- [x] Vercel Next.js and environment configuration
- [x] The account, card, loan, transaction, settings, and notification interfaces now use live Supabase reads and mutations/RPC calls where implemented.
- [x] Remembered-email login behavior, password reset request/update routes, loading states, inline feedback, modals, and toast feedback.
- [x] Interactive card freeze/unfreeze flow, account add/delete flow, loan application flow, transfer flow, transaction search/status filtering, and profile/settings persistence.
- [x] `202612240001_complete_actions.sql` for notifications, settings columns, card fields, and atomic/action RPC functions.
- [x] `202612250001_three_default_accounts.sql` for provisioning of three default accounts (USD, AED, ALL) on new user signup
- [x] Accounts screen now surfaces Supabase auth/query errors and distinguishes query failures from a successful empty result; it also warns when USD/AED/ALL defaults are missing and offers reload.

## Pending Work and Known Issues

- Supabase migrations must be executed manually in the SQL Editor before database actions work.
- The SQL migrations must be reviewed and tested on an empty Supabase project, especially the trigger and card RPC.
- Verify the real Vercel production domain and set it in `NEXT_PUBLIC_SITE_URL` and Supabase URL Configuration.
- Existing confirmation emails may contain old localhost URLs; resend confirmation/reset emails after URL configuration.
- The landing navigation uses real section anchors.
- `eslint@9.39.5` currently produces an npm deprecation notice in this environment. The `cache-dir` npm warning is an external Vercel/npm configuration warning and is not a source-code error.
- No actual card-payment processor, real banking ledger, KYC, regulatory verification, or external transfer service is connected.
- `profiles` update APIs and notification actions should be tested against deployed RLS.
- The dashboard currently contains demo-style/fallback display values in some overview cards; all persistent account balances, cards, loans, and transactions should be sourced from Supabase.
- No automated test suite is configured yet.
- Apply and test all five Supabase migrations in the target project before production use; verify trigger, RLS, grants, RPC functions, and starter account backfills.
- The dashboard overview's quick-send amount is a UI placeholder and should be replaced with a live selected-account balance before final production use.

## Workflow Rules

1. Keep VaultGuard as a portfolio/demo banking UI. Never imply real deposits, insurance, or regulated financial services.
2. Use the App Router and server components for initial authenticated data access.
3. Use `getUser()` for authorization checks. Do not trust `getSession()` alone for server authorization.
4. Use `@supabase/ssr` browser/server helpers and maintain session cookies correctly.
5. Use Supabase RLS and `auth.uid()` for every user-owned table.
6. Use Postgres RPC functions with row locking for atomic money transfers and sensitive mutations.
7. Filter every application query by `user_id` in addition to RLS.
8. Use Tailwind utility classes and Lucide icons; preserve the existing lavender/indigo dashboard palette.
9. Every mutation must provide loading, disabled, validation, inline error, success feedback, and reloading/revalidation.
10. No TODO comments, fake mutation-only state, or dead buttons/links may remain.
11. Before deployment, run `npm run build` and verify protected redirects and Supabase RLS.

## Dated Changelog

### 2026-12-24

- Added protected dashboard routes and a Supabase cookie-aware SSR setup.
- Added account, transaction, card, loan, settings, notifications, password reset, and callback UI/API integration components.
- Added the complete-actions SQL migration with notifications and RPC functions.
- Fixed Vercel Next.js framework configuration and cross-platform dependency issues.
- Established this living project handoff document.

### 2026-12-25

- Fixed `202612240001_complete_actions.sql`: every PL/pgSQL conditional now closes with `END IF;`; the file had mistakenly used `END;` after `IF` blocks.
- Added idempotent migration `202612250001_three_default_accounts.sql` to provision checking (USD), business (AED), and savings (ALL) account numbers for new and existing users.
- Replaced hardcoded sidebar currency badges with links showing each account's live balance and account-name accessible labels.
- Sidebar account summaries refresh after account creation, deletion, and successful transfers.
- Made the base schema migration rerunnable by dropping existing named RLS policies before recreating them.
- Accounts screen now surfaces Supabase auth/query errors and distinguishes query failures from a successful empty result; it also warns when USD/AED/ALL defaults are missing and offers reload.
- Updated Accounts UI diagnostics: Supabase fetch/auth errors now display their message; empty results and missing default currencies have separate guidance and reload actions.
- Added and committed the shared Toast component required by Accounts and Transactions client pages; its absence caused the Vercel module-resolution failure.

### 2026-12-25 (follow-up)

- Deferred authenticated dashboard layout Supabase auth/database work until an incoming request using Next.js `connection()`, avoiding prerender-time `Date.now()` errors.
- Added `202612260001_authenticated_table_grants.sql` to grant authenticated role table privileges required for RLS-governed CRUD; this resolves `permission denied for table accounts` while preserving row isolation policies.

Run the grants migration after the schema migrations if account queries return `permission denied for table accounts`. PostgreSQL table grants are required in addition to RLS policies; grants enable access, while RLS still filters rows by `auth.uid()`.

### 2026-12-26

- Added three-step beneficiary-to-transfer-to-confirmation wizard, with Supabase beneficiary persistence and pending transfer RPC.
- Added `202612260002_transfer_requests.sql` for transfer columns, RLS, notification support, and atomic pending request creation with balance reservation validation.
- Updated the living project context documentation with the transfer wizard flow and transaction/beneficiary database migration details.
- Transfer requests are demo/pending records only; they do not send external payments or debit account balances.
