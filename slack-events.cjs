function createSlackEventHandler({ language, allowedChannels }) {
  const channels = new Set(allowedChannels.map(({ team, channel }) => `${team}:${channel}`));
  const latest = new Map();

  return function handle({ type, team_id: team, event }) {
    if (type !== 'event_callback' || event?.type !== 'message') return;
    if (!language || !channels.has(`${team}:${event.channel}`)) return;
    if (event.subtype && event.subtype !== 'message_changed') return;

    const message = event.subtype === 'message_changed' ? event.message : event;
    if (!message?.user || message.bot_id || message.subtype || typeof message.text !== 'string') return;
    const revision = message.edited?.ts ?? message.ts;
    if (typeof message.ts !== 'string' || typeof revision !== 'string') return;

    const id = `${team}:${event.channel}:${message.ts}`;
    const previous = latest.get(id);
    if (previous !== undefined && revision <= previous) return;

    const decision = language({ id, text: message.text });
    latest.set(id, revision);
    if (decision.action === 'pass') return;
    return { ...decision, team, channel: event.channel, timestamp: message.ts, author: message.user };
  };
}

module.exports = { createSlackEventHandler };
