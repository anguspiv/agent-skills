Four of the seven items are needed to get the accountant her file by January 5, and one of those four is narrowed. XLSX/PDF, the monthly email and the design-system move can wait. That leaves two tickets.

**Goal:** "Our accountant needs last quarter's invoices as a CSV by January 5 so she can file." Last quarter here means Oct 1 to Dec 31, 2026.

| # | Item | Call | Why | What would bring it back |
|---|------|------|-----|--------------------------|
| 1 | CSV download for a date range | keep | This is the file she needs. | |
| 2 | Date-range picker | narrow | Two plain date fields ("From" and "To") with a Download button are enough to pick Oct 1 to Dec 31. No picker widget is needed. | People find the plain fields clumsy in real use. |
| 3 | Finance role only | keep | Invoice data is financial and must stay with the people allowed to see it. The check goes on the endpoint, not only on the button. | |
| 4 | XLSX and PDF | later | She asked for a CSV. | She, or another recipient, asks for a different format. |
| 5 | Monthly auto-email on the 1st | later | Filing needs one file once. A finance user can download it and send it. | She wants it every month. Before building it, decide how invoice data gets to her safely: a link behind a login, not an attachment. |
| 6 | Move the table to the new design system | cut | Nothing in the export depends on it, and it puts a deadline ticket at risk. | It gets scheduled as its own piece of design work. |
| 7 | Tests for the export | keep | They show that the right rows, and only the right users, get through. They are built into each ticket below rather than filed separately. | |

**Tickets**

**1. Finance users can download invoices for a date range as CSV (by URL)**
Add `GET /invoices/export.csv?from=YYYY-MM-DD&to=YYYY-MM-DD`, built on Rails `respond_to` and Ruby's standard `CSV` library. No new gem is needed. This ticket alone meets the deadline: a finance user can open the URL and send the file.
It must handle:
- Both end dates are included. Dec 31 counts as the whole day in the app's time zone.
- Non-finance users get a 403. Logged-out users are sent to sign-in.
- If `from`/`to` is missing or invalid, or `from` is after `to`, return a 400 with a message, not a 500.
- Commas, quotes and accents in client names don't break the file. Cells that start with `=`, `+`, `-` or `@` are escaped so Excel doesn't run them as formulas.
- Amounts are written as exact decimals, with no float rounding, plus a currency column.
- A range with no invoices returns a file with only the header row.

Done when:
- Signed in as a finance user, opening `/invoices/export.csv?from=2026-10-01&to=2026-12-31` downloads a CSV. Its row count matches the same date filter run in `bin/rails console`.
- Request specs pass for each of these:
  - a finance user gets the CSV
  - a non-finance user gets a 403
  - a logged-out user is redirected
  - invoices dated Oct 1 and Dec 31 are in the file; Sep 30 and Jan 1 are not
  - a client name starting with `=` comes out escaped
  - a bad range returns a 400

**2. From/To fields and a Download CSV button on `/invoices`**
Add a small form that submits to the ticket 1 endpoint, with two native `<input type="date">` fields labelled "From" and "To". Only finance users see it. Keep the current table markup as it is.

Done when:
- Signed in as finance, a user can go to `/invoices`, enter 2026-10-01 and 2026-12-31, click Download CSV, and get the same file as ticket 1.
- Signed in as a non-finance user, the form is not on the page.
- A system test covering both cases passes.

**Before ticket 1 starts, I need two answers:**
1. Which date puts an invoice in "last quarter": the issue date, the due date or the paid date? This decides which invoices she files.
2. Which columns does she need, and should draft or voided invoices be included? A sample from her, or the import format of her software, would settle both.
