# Friends Expense Tracker — v1.0 Specification

**Status:** Draft 1.0
**Last updated:** 2026-05-11
**Owner:** Solo founder
**Scope:** Web-only MVP for production launch

---

## 1. Overview

A web application that lets a single user track expenses they have paid on behalf of friends, and the resulting balances each friend owes them. The app is a **personal balance ledger** — friends do not have accounts; they exist only as named entities the user tracks. The app does **not** process payments; it records what is owed and allows the user to mark debts as settled.

The product is designed around the typical Thai social spending pattern: one person pays the bill at a restaurant, then collects from the group. Calculation handles Thai-style service charge and VAT correctly.

---

## 2. Scope

### 2.1 In scope (v1.0)

- Single-user account with email/password authentication.
- Personal friend list (create, rename, delete).
- Expense entry with one or more shared groups plus per-friend individual amounts.
- Thai-style charge calculation (service applied first, VAT second).
- Real-time per-friend cost preview before save.
- Per-friend balance tracking with single-friend and bulk settlement.
- Chronological expense history with soft delete.
- Payment records with audit timestamps.

### 2.2 Out of scope (v1.0)

The following are explicit non-goals. They may be reconsidered in v1.1+ but must not be introduced into v1 scope without revising this document.

- Real money movement (no Stripe, PromptPay, card processing).
- Multi-user collaboration; friends do not have accounts.
- Native mobile apps (web is responsive but no iOS/Android binaries).
- Multi-currency support (THB only).
- Receipt / photo attachments.
- Free-text notes per expense.
- Search or filtering on history.
- CSV or any data export.
- Partial payments (a split is either paid or unpaid).
- Reverse-direction expenses ("a friend paid for me").
- Friend tags or grouping.
- Offline support / PWA install.
- Thai-language UI (English only in v1).

### 2.3 Assumptions

- Primary market: Thailand. THB is the only currency.
- Thai PDPA is the governing privacy law.
- The user is an authenticated individual; friends are name labels only.
- Date/time displayed in Asia/Bangkok timezone (UTC+7, Indochina Time).
- Default UI language: English.

---

## 3. Glossary

- **Friend** — a named entity the user tracks. Has no account, no login.
- **Expense** — a single recorded event (e.g. "MK Restaurant") that produces one or more splits.
- **Shared Group** — within an expense, a set of friends sharing a single total amount equally.
- **Individual Amount** — within an expense, a specific amount attributed to a single friend, added on top of any shared portion.
- **Subtotal** — for a given friend within an expense: their shared portion(s) plus their individual amount, before any charges.
- **Charges** — service charge and VAT, applied on top of subtotal per FR-18.
- **Final** — the amount a friend owes for one expense, after charges and rounding. Stored on the split.
- **Split** — the stored record of one friend's final amount for one expense. State is one of: `unpaid`, `paid`, `written_off`.
- **Payment** — a record that one or more splits have been settled, with a timestamp.

---

## 4. Functional Requirements

### 4.1 User Authentication

| ID    | Requirement                                                                                                         |
| ----- | ------------------------------------------------------------------------------------------------------------------- |
| FR-01 | The system shall allow users to create an account using an email address and password.                              |
| FR-02 | The system shall allow registered users to sign in with their email and password.                                   |
| FR-03 | The system shall allow signed-in users to sign out at any time.                                                     |
| FR-04 | The system shall enforce that all expense and friend data is visible only to the authenticated user who created it. |
| FR-05 | The system shall persist the user session so the user does not need to sign in again on every visit.                |

### 4.2 Friend Management

| ID                | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-06 _(revised)_ | On first login, the user has zero friends. The app shall present an empty-state with a prominent "Add your first friend" call-to-action. Expense entry shall be unavailable until at least one friend exists.                                                                                                                                                                                                                                                                           |
| FR-07             | The user shall be able to rename any friend; the new name shall be reflected everywhere immediately (including historical records).                                                                                                                                                                                                                                                                                                                                                     |
| FR-08             | The user shall be able to add new friends, with no upper limit.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| FR-09 _(revised)_ | The user shall be able to delete a friend. If the friend has zero outstanding balance, a confirmation dialog appears and on confirmation the friend is soft-deleted. If the friend has an outstanding balance, the dialog shall display the balance amount and offer two paths: (a) "Settle balance first" navigates to the friend's detail view, (b) "Write off and delete" soft-deletes the friend and marks all their unpaid splits as `written_off` (a state distinct from `paid`). |
| FR-10 _(revised)_ | Deleting a friend is a soft delete via a `deleted_at` timestamp. The friend is hidden from active friend lists, expense entry, and balance views, but remains visible in historical expense records to preserve auditability. After 90 days a soft-deleted friend may be permanently purged. Within the 90-day window, soft-deleted friends may be restored.                                                                                                                            |

### 4.3 Expense Entry

| ID    | Requirement                                                                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-11 | The user shall be able to create a named expense event (e.g. "MK Restaurant"). The name is required and must be non-empty.                                                                                               |
| FR-12 | An expense shall support one or more shared groups, each with an independent total amount and an independent set of selected friends.                                                                                    |
| FR-13 | Within each shared group, the total amount shall be divided equally among the selected friends. Division uses satang precision internally; rounding to whole baht happens only at the per-friend final step (see FR-33). |
| FR-14 | An expense shall support individual amounts entered per friend, which are added on top of any shared portion.                                                                                                            |
| FR-15 | Shared groups and individual amounts shall be combinable within a single expense entry.                                                                                                                                  |
| FR-16 | The user shall be able to optionally apply a VAT charge (default 7%) to each person's subtotal. The percentage shall be editable per expense.                                                                            |
| FR-17 | The user shall be able to optionally apply a service charge (default 10%) to each person's subtotal. The percentage shall be editable per expense.                                                                       |
| FR-18 | When both charges are enabled, the service charge shall be applied first, followed by VAT, consistent with standard Thai restaurant billing practice.                                                                    |
| FR-19 | The system shall display a live preview showing each friend's itemised breakdown (shared portion(s), individual amount, service amount, VAT amount, and final amount) before the expense is saved.                       |
| FR-20 | Only friends with a non-zero final amount shall appear in the preview and be stored as splits.                                                                                                                           |
| FR-21 | The expense form shall reset cleanly after a successful submission, ready for a new entry. The previously used VAT and service-charge percentages shall be remembered as defaults for the next expense.                  |

### 4.4 Balance Tracking

| ID    | Requirement                                                                                                                                                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-22 | The system shall calculate and prominently display the total outstanding balance owed across all friends.                                                                                                                                        |
| FR-23 | The system shall display a per-friend summary showing each friend's name and their current outstanding balance, sorted by outstanding amount descending (largest debt first). Friends with zero balance are collapsed under a "Settled" section. |
| FR-24 | The user shall be able to tap a friend's summary card to view a detailed, itemised list of that friend's unpaid expense splits.                                                                                                                  |
| FR-25 | The user shall be able to mark an individual friend as fully paid, clearing all their outstanding splits in one action. A payment record (FR-36) is created.                                                                                     |
| FR-26 | The user shall be able to settle all friends' outstanding balances simultaneously with a single action, subject to a confirmation step (FR-34).                                                                                                  |

### 4.5 Expense History

| ID    | Requirement                                                                                                                                                                                                  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-27 | The system shall maintain a chronological history of all recorded (non-deleted) expenses, newest first.                                                                                                      |
| FR-28 | Each history entry shall display the expense name, date and time, total amount, and the per-friend split amounts.                                                                                            |
| FR-29 | Splits that have been marked as paid shall be visually distinguished (strikethrough text). Splits in the `written_off` state shall be distinguished separately (e.g. greyed out with a "written off" label). |
| FR-30 | The user shall be able to delete an individual expense record from the history. Deletion is a soft delete (FR-35).                                                                                           |

### 4.6 Calculation & Display Rules (new)

| ID    | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-31 | Currency is THB only. All amounts displayed to the user shall be whole baht with the ฿ symbol, no decimals.                                                                                                                                                                                                                                                                                                                              |
| FR-32 | The expense date defaults to "now" (Asia/Bangkok). The user may edit it and backdate up to 90 days, but may not forward-date.                                                                                                                                                                                                                                                                                                            |
| FR-33 | Internal calculation shall use satang precision (2 decimal places) throughout. Per-friend shared portions, service amounts, and VAT amounts shall be computed at satang precision. Each friend's **final** amount shall be rounded up (CEIL) to the nearest whole baht only at the storage and display step. The live preview shall show the precise satang values for shared/service/VAT lines and the CEIL'd final on the bottom line. |
| FR-34 | The "Settle all" action (FR-26) requires a confirmation modal that displays the total amount being settled and the number of friends affected.                                                                                                                                                                                                                                                                                           |
| FR-35 | Deleting an expense (FR-30) is a soft delete via a `deleted_at` timestamp on the expense record. Soft-deleted expenses are hidden from history but retained for 90 days, after which they are permanently purged. Splits belonging to a soft-deleted expense are excluded from balance calculations regardless of paid state.                                                                                                            |
| FR-36 | Settlement actions (FR-25, FR-26) create one payment record per friend with: timestamp, list of cleared split IDs, total amount cleared. Payment records are immutable. An "undo last settlement" action shall be available for 24 hours after settlement, which removes the payment record and restores the splits to `unpaid`.                                                                                                         |
| FR-37 | An expense may only be saved if: (a) the name is non-empty, (b) the total of all shared groups + individual amounts is greater than zero, (c) at least one friend has a non-zero final amount after calculation.                                                                                                                                                                                                                         |
| FR-38 | Friends have a stable internal ID. All splits, payments, and balance records reference the ID, not the display name. Renames (FR-07) update the display name only and preserve historical references.                                                                                                                                                                                                                                    |
| FR-39 | Shared groups within an expense must have at least two friends selected and a total amount greater than zero, or they cannot be saved. The same friend may appear in multiple shared groups within one expense (their shares from each are summed in the subtotal).                                                                                                                                                                      |

---

## 5. Calculation worked examples

These examples define the canonical expected behaviour of the calculation engine. They should be encoded directly as unit tests.

### Example 1 — Simple equal split, no charges

**Input:**

- Expense name: "Coffee at Roots"
- Shared Group 1: ฿120, members [A, B, C]
- No individual amounts. Service charge off. VAT off.

**Per friend:**
| Friend | Shared | Individual | Subtotal | Service | VAT | Final |
|---|---|---|---|---|---|---|
| A | ฿40.00 | ฿0.00 | ฿40.00 | — | — | **฿40** |
| B | ฿40.00 | ฿0.00 | ฿40.00 | — | — | **฿40** |
| C | ฿40.00 | ฿0.00 | ฿40.00 | — | — | **฿40** |

**Total collected from friends:** ฿120. **Bill total:** ฿120. **Surplus to user:** ฿0.

### Example 2 — Restaurant, equal split, both charges

**Input:**

- Expense name: "MK Restaurant"
- Shared Group 1: ฿900, members [A, B, C]
- Service charge: 10%. VAT: 7%.

**Per friend:**
| Friend | Shared | Subtotal | Service (10%) | After service | VAT (7%) | Pre-CEIL | Final |
|---|---|---|---|---|---|---|---|
| A | ฿300.00 | ฿300.00 | ฿30.00 | ฿330.00 | ฿23.10 | ฿353.10 | **฿354** |
| B | ฿300.00 | ฿300.00 | ฿30.00 | ฿330.00 | ฿23.10 | ฿353.10 | **฿354** |
| C | ฿300.00 | ฿300.00 | ฿30.00 | ฿330.00 | ฿23.10 | ฿353.10 | **฿354** |

**Total collected:** ฿1,062. **Bill total (฿900 × 1.10 × 1.07):** ฿1,059.30. **Surplus to user:** ฿2.70.

### Example 3 — Mixed shared + individual amounts with charges

**Input:**

- Expense name: "Dinner + my friend's extra cocktail"
- Shared Group 1: ฿1,000, members [A, B, C, D]
- Individual amount: B = ฿200 (extra cocktail)
- Service charge: 10%. VAT: 7%.

**Per friend:**
| Friend | Shared | Individual | Subtotal | After service | After VAT | Final |
|---|---|---|---|---|---|---|
| A | ฿250.00 | ฿0.00 | ฿250.00 | ฿275.00 | ฿294.25 | **฿295** |
| B | ฿250.00 | ฿200.00 | ฿450.00 | ฿495.00 | ฿529.65 | **฿530** |
| C | ฿250.00 | ฿0.00 | ฿250.00 | ฿275.00 | ฿294.25 | **฿295** |
| D | ฿250.00 | ฿0.00 | ฿250.00 | ฿275.00 | ฿294.25 | **฿295** |

**Total collected:** ฿1,415. **Bill total ((฿1,000 + ฿200) × 1.10 × 1.07):** ฿1,412.40. **Surplus to user:** ฿2.60.

### Example 4 — Multiple shared groups + uneven equal split

**Input:**

- Expense name: "Two-table dinner"
- Shared Group 1: ฿1,000, members [A, B, C] (table 1 food)
- Shared Group 2: ฿500, members [A, D] (table 2 desserts)
- No individual amounts. Service charge: 10%. VAT: 7%.

**Per friend:**
| Friend | Shared G1 | Shared G2 | Subtotal | After service | After VAT | Final |
|---|---|---|---|---|---|---|
| A | ฿333.33 | ฿250.00 | ฿583.33 | ฿641.67 | ฿686.59 | **฿687** |
| B | ฿333.33 | ฿0.00 | ฿333.33 | ฿366.67 | ฿392.34 | **฿393** |
| C | ฿333.33 | ฿0.00 | ฿333.33 | ฿366.67 | ฿392.34 | **฿393** |
| D | ฿0.00 | ฿250.00 | ฿250.00 | ฿275.00 | ฿294.25 | **฿295** |

(Note: ฿1,000 ÷ 3 = ฿333.33 exactly to satang; the third decimal is dropped at the satang-precision step. Total of three shares = ฿999.99 vs ฿1,000; the ฿0.01 difference is the rounding remainder at satang scale, which gets absorbed when CEIL is applied at the final step.)

**Total collected:** ฿687 + ฿393 + ฿393 + ฿295 = **฿1,768**.
**Bill total ((฿1,000 + ฿500) × 1.10 × 1.07):** ฿1,765.50.
**Surplus to user:** ฿2.50.

### Example 5 — Zero-final friend exclusion

**Input:**

- Expense name: "Drinks I owe Bob for last time"
- Shared Group 1: ฿0, members [] (no shared portion)
- Individual amount: B = ฿0, C = ฿100
- Service charge: off. VAT: off.

**Per friend:**

- B: subtotal ฿0, final ฿0 → **excluded** from preview and not stored as a split (FR-20).
- C: subtotal ฿100, final ฿100 → **included**.

**Stored splits:** [C: ฿100].

---

## 6. UX notes per screen

These are not pixel-perfect designs but constraints the eventual designs must satisfy.

### 6.1 Authentication

- Two screens: Sign Up, Sign In. Single field flow (email then password) or both-on-one-screen are both acceptable; consistent.
- Session persists across browser closes (FR-05) — use long-lived session cookies or refresh tokens.
- Sign Out is a menu item accessible from anywhere in the app.

### 6.2 First-run empty state (post-FR-06 revision)

- After first sign-in: full-screen empty state with illustration, one-line copy ("Start by adding the friends you split expenses with"), and a single CTA "Add your first friend".
- The bottom nav / app shell is visible but the "New Expense" action is disabled with tooltip "Add a friend first".

### 6.3 Friend list / dashboard

- Total outstanding balance shown at the top (FR-22), large type.
- Per-friend cards below, sorted by outstanding amount descending (FR-23, FR-40 → now FR-23 revised).
- Friends with zero balance collapsed under a "Settled" disclosure section.
- Floating action button: "+ New Expense" (only enabled if ≥1 friend exists).
- Secondary action: "Settle All" with confirmation (FR-26, FR-34).

### 6.4 Expense entry form

Single screen, divided into sections from top to bottom:

1. **Header** — name field (required), date/time picker (defaults to now, backdatable 90 days).
2. **Shared groups** — list of group cards, each with: total amount input, friend chips (tap to toggle), "Add another group" button.
3. **Individual amounts** — list of all friends with an optional amount input per row.
4. **Charges toggle** — two switches (Service 10%, VAT 7%) with editable percentages.
5. **Live preview** — per-friend rows showing breakdown. Updates on every keystroke.
6. **Save button** — disabled until FR-37 conditions met.

The form must be operable on a mobile-width viewport (375px wide).

### 6.5 Friend detail (FR-24)

- Friend name (editable inline → FR-07).
- Outstanding balance.
- List of unpaid splits, each showing expense name, date, amount.
- "Mark fully paid" button (FR-25) with confirmation.
- Tab or section for "Paid history" showing past splits with `paid_at` timestamp, useful for "did I already collect from this person?" questions.

### 6.6 History (FR-27, FR-28)

- Reverse-chronological list of expense cards.
- Each card: expense name, date/time, total amount, expandable section with per-friend split list.
- Paid splits strikethrough; written-off splits greyed with label (FR-29).
- Each card has an overflow menu with "Delete" (soft delete → confirmation → FR-30).

### 6.7 Settlement confirmation modal (FR-34)

- Title: "Settle all balances?"
- Body: "This will mark **N splits** across **M friends** as paid. Total cleared: **฿X,XXX**."
- Buttons: "Cancel" (secondary), "Settle all" (primary).
- After confirm: success toast with "Undo" link for 24 hours (FR-36).

---

## 7. Non-functional notes

These are not yet formal NFRs but are anchored expectations for v1:

- **Performance**: live preview recalculation must feel instant (<50ms) for any realistic expense (up to ~20 friends, ~5 shared groups).
- **Data isolation**: row-level security at the database layer (every query scoped by `user_id`). Belt-and-suspenders with API-layer checks.
- **Availability**: best-effort for solo founder; no SLA committed publicly.
- **Privacy (PDPA)**: clear Privacy Policy and Terms of Service published before public launch; data export and account deletion endpoints scoped for v1.1 but acknowledged as PDPA obligations.

---

## 8. Decisions log

| Date       | Decision                                                                           | Reasoning                                                                                                                                    |
| ---------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-05-11 | Friends are names only, not app users.                                             | Solo-founder simplicity; eliminates invitation/consent flows; matches Splitwise-Lite model.                                                  |
| 2026-05-11 | Display in whole baht only; CEIL rounding.                                         | User preference. Trade-off: friends collectively pay slightly more than the bill (typically ฿1–฿5 per expense); surplus stays with the user. |
| 2026-05-11 | CEIL applied only at the per-friend _final_ amount, not at each intermediate step. | Minimizes surplus; keeps the live preview's intermediate lines accurate to satang for transparency.                                          |
| 2026-05-11 | Pre-charge (NET) amounts entered.                                                  | Matches Thai restaurant receipt convention (menu prices are pre-charge).                                                                     |
| 2026-05-11 | Separate payment records, not just a boolean.                                      | Richer audit trail; enables 24-hour undo; supports future "show me my payment history with Friend X".                                        |
| 2026-05-11 | Soft delete for expenses AND friends.                                              | Avoids data loss from misclicks; preserves historical accuracy.                                                                              |
| 2026-05-11 | Start with zero friends; user adds their own.                                      | Cleaner first-run UX than seeding "Friend 1…9" placeholders.                                                                                 |
| 2026-05-11 | New `written_off` split state for FR-09 deletion path.                             | Distinct from `paid` so historical reports can separate "actually paid" from "deleted while owing".                                          |

---

## 9. Open questions

None at this time. Reopen via change requests as new questions arise.

---

## 10. Change history

| Date       | Version   | Summary                                            |
| ---------- | --------- | -------------------------------------------------- |
| 2026-05-11 | 1.0 draft | Initial consolidated spec covering FR-01 to FR-39. |
