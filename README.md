# Community Slack bot

An independent open-source project with Spark Portfolio as its first intended integration.

Run the offline prototype tests with `node --test`. They use synthetic events and require no Slack account.

## Product scope

- Language guidance automatically sends a private explanation, a suggested reading from editable community guidance, and an invitation to revise. A subsequent edit is checked automatically. Serious cases and recurring harmful behavior go to human review.
- The glossary lets users look up organizational language and suggest definitions. Glossary edits never change language guidance rules.
- Project and process Q&A uses a read-only adapter supplied by each deployment. Verify which Spark data source holds approved descriptions and links before connecting the adapter.

One Slack identity serves all enabled features. The process imports only modules enabled in its configuration. A deployment can use narrower workspace and channel settings within that set. Installations that only need the glossary should be able to omit passive message access.

## First implementation

The offline prototype checks a small set of explicit, synthetic scenarios. It models a first nudge, a clean edit, a persistent match, and a direct escalation. It stores state in memory. It makes no Slack calls and takes no enforcement actions. The sample rules demonstrate the configuration format. One example sends an educational note for a standalone 👌 and lets a clearly approving message such as “Looks good 👌” pass. The note explains the possible reading without treating the gesture as a violation. The sample rules are unsuitable as a production detection policy.

Next, connect the language module to Slack message and edit events in a test channel, with an authorized private delivery method. Validate message identity, retry deduplication, durable pending state, context handling, and the visibility of moderator reports before live use. Compare the old Spark checkout's warning and dictionary code for reusable behavior. Use the public upstream and verify licensing before copying code.

The offline Slack event adapter accepts Events API message and edit payloads for configured workspace and channel pairs. It ignores bot messages and repeated or older revisions. It returns a delivery decision to the caller without including the original message text. The revision history is in memory. Authentication, private delivery, and durable state are the next integration work.

`slack-delivery.cjs` registers the language feature on a Bolt app supplied by the caller. Configure a private moderator channel for each monitored workspace. Nudges go to the author's App Home conversation. Moderator alerts contain a message reference and rule, without the message text. The delivery layer coalesces concurrent retries and retains failed deliveries for the caller to retry in-process. A running bot still needs an authenticated Bolt receiver and persistent event and delivery state. The tests use a fake Slack client.
