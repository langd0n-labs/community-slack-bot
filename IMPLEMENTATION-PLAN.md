# Slack language guidance pilot

## Scope

Use one Spark test workspace, one private test channel, and a separate private moderator channel. Use synthetic messages only. Filter the workspace, channel, bot messages, and unsupported events before policy evaluation. Keep sample rules separate from production policy. Use the words “OK hand gesture” in descriptions and summaries. A standalone OK hand gesture can trigger education. Clearly approving context, such as “Looks good” with that gesture, must pass.

## Milestones

1. **Durable intake and policy.** Configure a signed Bolt HTTP receiver. Verify signatures and acknowledge events only after durable intake. Use SQLite on a persistent volume. In one transaction, commit event ID deduplication, stable message identity and revision, nudge state, and any pending delivery. Reject duplicate events and older revisions. Evaluate edits against the latest accepted revision. Cancel an unsent suggestion when an edit resolves the match. Keep source message text out of durable state and logs. Keep secrets out of files and source code. See the [Bolt HTTP receiver configuration](https://docs.slack.dev/tools/bolt-js/concepts/receiver/) and [Events API](https://docs.slack.dev/apis/events-api/).

2. **Private suggestions.** First review the [legacy Spark code at commit 2f4af53](https://github.com/BU-Spark/se-chaoss-slack-bot/commit/2f4af53). In `features/dei/utilities.js` lines 35–65, it used `chat.postEphemeral` for the author in the source channel, with a Why button and no `thread_ts`. In `features/dei/messageChecker.js`, it used the original timestamp for later edit lookup, but its call wiring is broken. The target experience is private, transient, and visibly tied to the source message. Check the public upstream and its license before reusing any old code. Test [`chat.postEphemeral`](https://docs.slack.dev/reference/methods/chat.postEphemeral/) as the candidate delivery method. Slack documents recipient-only channel delivery, an active recipient in the channel, and an existing active thread for thread display. Use the parent message timestamp for `thread_ts`. An accepted call does not prove display. Test source messages both with and without an existing thread and inspect what the recipient actually sees. Use this documented Slack test to make the pilot go/no-go decision. If message anchoring cannot be preserved, record a no-go. Do not automatically fall back to a DM.

3. **Moderator review and recovery.** Send matches for explicit review rules to the private moderator channel. Recurrence thresholds remain a policy question beyond this pilot. Include the message reference and rule, without source text. Persist delivery status. Retry sends when Slack definitively did not accept them. For rate limits, retry after the prescribed delay. Record ambiguous sends for inspection rather than blindly resending them. Recover pending work after restart.

## Acceptance checks

- Replay duplicate events and retry deliveries. Verify one policy transition and no duplicate known-success delivery.
- Deliver edits out of order, including a resolving edit before an older matching revision. Verify the latest revision wins and cancels any unsent suggestion.
- Restart after durable intake and before delivery. Verify pending work recovers without source text in SQLite or logs.
- Send synthetic events from the wrong channel and workspace. Verify neither reaches policy evaluation nor creates a delivery.
- Verify the author alone sees the private suggestion, moderators can see alerts in their channel, and other test users cannot see either private delivery.
- Verify standalone OK hand gesture education and the approving-context pass. Verify moderator alerts contain the message reference and rule.
- Exercise both existing-thread and no-thread suggestion cases. Inspect recipient display and record the anchoring go/no-go decision.

## First work item

Inspect the existing event adapter, delivery layer, and tests. Map their current identities and transitions to a SQLite schema and transaction boundary. Add a synthetic test that proves an event and its pending delivery survive restart together before connecting Slack.
