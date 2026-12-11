Happy to break this up. One thing first, though: only part of this list is needed for January 5. The rest is fine work, but if it all goes in one batch, the deadline depends on the slowest item (PDF layouts, a scheduled mailer, a table redesign). So I've split it into **what ships before Jan 5** and **what comes after**.

Quick note on timing: today is Dec 11, so "last quarter" when she files is **Q4 2026 (Oct 1 to Dec 31)**. Invoices dated Dec 31 won't exist until the quarter closes, so the earliest a complete file can exist is Jan 1. That leaves very little room. Planning the dates around that is the main point of this split.

## Before Jan 5 (the accountant's deadline)

**Ticket 1: CSV export of invoices for a date range**
- `GET /invoices/export.csv?from=YYYY-MM-DD&to=YYYY-MM-DD`
- One row per invoice. Columns to be confirmed with the accountant (see questions below). A reasonable default is invoice number, client, issue date, due date, status, subtotal, tax, total, currency, paid date.
- Range is inclusive on both ends and uses the agency's time zone, so a Dec 31 evening invoice doesn't fall out.
- Amounts as plain decimals (no currency symbols or thousands separators) so spreadsheets read them correctly. UTF-8 with BOM so Excel shows client names with accents correctly.
- Done when: an export for Oct 1 to Dec 31 matches the invoice count and the total on `/invoices` for the same period.

**Ticket 2: Restrict export to the finance role**
- Only users with `finance` can hit the export endpoint (403 for everyone else). The download link only shows for them.
- Small, but it belongs in the first release: this file contains every client's billing data.
- Done when: a non-finance user gets 403 on the URL directly, not just a hidden button.

**Ticket 3: Simple date inputs on the invoices page**
- Two plain date fields ("From", "To") and a "Download CSV" button, using the page's current styles. No new picker component.
- Optional preset: "Last quarter".
- If this slips, finance can still use the URL directly, so it shouldn't block the release.

**Ticket 4: Tests for the export**
- Request specs: finance user gets a CSV with the right rows; non-finance gets 403; range edges (an invoice on the `from` date and one on the `to` date are included, one the day after is not); empty range gives a header-only file.
- Check one row's contents against the invoice, including amounts and a name with a comma or quotes in it.
- This ships with tickets 1 and 2, not after.

**Target:** merged and deployed by **Dec 23**, so the holidays don't touch it. Then on **Jan 2** someone with the finance role runs the Q4 export, checks the totals against the app, and sends it to the accountant. That leaves Jan 3 to 5 as buffer if she asks for changes.

**Fallback:** if the feature isn't ready, a developer can create the same CSV from the Rails console on Jan 2 in about 15 minutes. That way the filing never depends on the feature shipping on time.

## After Jan 5 (separate tickets, no deadline)

**Ticket 5: XLSX and PDF export**
- XLSX is fairly cheap once CSV exists (adds a gem such as `caxlsx`). PDF is a bigger job: someone has to design the layout, and it needs a rendering library (`wicked_pdf`/`grover`) and its deployment dependencies.
- Before building: does anyone actually need these? If the accountant is happy with CSV, I'd drop PDF and hold XLSX until someone asks for it.

**Ticket 6: Automatic monthly email to the accountant**
- Scheduled job on the 1st that generates the previous month's CSV and emails it.
- Needs decisions first: is it monthly or quarterly (she files quarterly)? Which address, and who can change it? Are we OK sending all client billing data as an email attachment, or should it be a link that expires? What happens if the job fails?
- Also needs a scheduler in production (sidekiq-cron / solid_queue recurring / cron) if we don't already have one.

**Ticket 7: Move the invoices table to the design system components**
- A separate task: it has nothing to do with the export, and it touches the page finance will use during the filing window. I'd do it after Jan 5 so a visual regression can't get in the way of the deadline.
- Ticket 3's date fields can be moved over at the same time, using the design system's date picker if it has one.

## Questions for you (or the accountant)

1. **Which columns does she need?** And should the date range apply to issue date or payment date? For filing, this often matters (cash vs. accrual). It's the one question that could change ticket 1, so it would be best to ask her this week.
2. **Should drafts and voided invoices be included?** My default: exclude drafts, include voided ones with their status shown.
3. **Who has the finance role today?** Someone has to be able to run the export on Jan 2. If no one has it, we should grant it before the holidays.
4. **Multiple currencies?** If any invoices aren't in your main currency, she'll need a currency column at minimum.

If you're happy with this split, I'll create tickets 1 to 4 now, and 5 to 7 as backlog items marked "after Jan 5".
