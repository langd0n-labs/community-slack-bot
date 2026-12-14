const { createSlackEventHandler } = require('./slack-events.cjs');

function registerSlackDelivery(app, { language, allowedChannels, reviewChannels }) {
  if (!language) return;
  for (const { team, channel } of allowedChannels) {
    const reviewChannel = reviewChannels.get(team);
    if (!reviewChannel || reviewChannel === channel) {
      throw new Error('Configure a separate moderator review channel for each monitored workspace');
    }
  }
  const handle = createSlackEventHandler({ language, allowedChannels });
  const pending = new Map();

  app.event('message', async ({ body, client }) => {
    const eventId = body.event_id;
    if (typeof eventId !== 'string') return;

    let delivery = pending.get(eventId);
    if (!delivery) {
      const decision = handle(body);
      if (!decision || decision.action === 'resolved') return;

      const channel = decision.action === 'private-nudge'
        ? decision.author
        : reviewChannels.get(decision.team);

      const text = decision.action === 'private-nudge'
        ? [decision.explanation, decision.reading, decision.invitation].filter(Boolean).join('\n')
        : `Review requested for message ${decision.timestamp} in channel ${decision.channel}. Rule: ${decision.rule}.`;

      delivery = { channel, text };
      pending.set(eventId, delivery);
    }

    delivery.inFlight ??= Promise.resolve().then(() => client.chat.postMessage({
      channel: delivery.channel,
      text: delivery.text,
      mrkdwn: false,
      unfurl_links: false,
      unfurl_media: false,
    }));
    try {
      await delivery.inFlight;
      pending.delete(eventId);
    } catch (error) {
      delivery.inFlight = undefined;
      throw error;
    }
  });
}

module.exports = { registerSlackDelivery };
