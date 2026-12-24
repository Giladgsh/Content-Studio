# Marketing brief pilot

Studio’s Daily brief combines a reviewed marketing reading with the existing news and research feed. The private tour runs the same calculator with fictional examples and per-brand browser storage. The authenticated app starts empty. No scheduled refresh or provider write is installed.

## Try it

Use Daily brief, then Import reading and Get template. The JSON file belongs to the selected brand. Replace the sample rows, verify the control totals and set sample to false. Use UTC timestamps with whole seconds, ISO dates and one currency per file (EUR, USD or GBP). Select the file and inspect the preview before saving. Keep the compact JSON below 50,000 characters. Supply aggregates and pseudonymous owner or deal identifiers only. No raw contacts or credentials.

The reporting period applies to spend and paid contacts. Update the sales stages and associated deals as of the reading. Supply a fixed offer mapping for each channel and ad set, a CRM row for each channel and offer, plus separately sourced channel totals. Explicit zeroes are required if there were no contacts. Map SQL and Opportunity into sql, count each paid contact once, and assign each deal to one offer. Supply the total number of lead records separately from contacts. Use the last observed log row per sender. Source checks are imported evidence. A reported read or failure must carry a check time from the reading day. Otherwise use Unchecked with a null check time and a next step.

Only like-for-like periods and currencies get a direct comparison. The first imported reading in the tour leaves the example series behind. The latest 30 imports are retained. Decision IDs use the reason and deal ID, source name, or channel and offer. A saved decision persists across readings. When the trigger is absent, earlier reviews are listed separately. Resolved items do not count as open. Ready for review has no execution side effects. Per-brand thresholds are editable. The initial values are pilot assumptions.

## Staging setup

1. Apply the additive migration 202612240002_finmp_briefs.sql to an isolated staging database. The new table has no browser role access. Keep the service role key server-side. The existing session endpoint still needs only the public key and verified user token.
2. Provision each brand in the client’s FINMP_CONNECTORS entry as described in FINMP-NEXT.md. The handler requires active membership, an active client and a provisioned brand. A client admin or designated platform owner can save. The read_marketing_brief permission grants read access to all provisioned brands of that client. Do not assign it to staff who may only see selected brands. Separate per-user brand grants are future work.
3. Exercise briefRead and briefChange through the existing authenticated Studio endpoint. Initial insert and conditional updates reject competing writes. Verify two clients, a viewer, a stale edit and an unavailable database before any rollout. The server stores the last writer and revision. This is not a full audit log.
4. Run node --test tests/*.mjs on Node 24. Tests use synthetic inputs, browser stubs and a simulated store. No credentials or paid API calls are needed.

## Next integrations

Start with read-only HubSpot offer and lifecycle grouping and one paid channel. Add a reconciliation screen for unknown offer mappings and separate currency and attribution windows. Follow with per-page social reports, dated outreach logs, crawl health and scheduled Search Console queries. Add weekly competitor monitoring and notifications only after data freshness can be verified. No campaign, CRM or publishing changes belong in the collection job.
