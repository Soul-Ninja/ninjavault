const origin = 'https://ninjavault.pages.dev';
const events = ['follow_click', 'pack_unlock', 'prompt_copy'];

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return new Response(null, {status: 405});
  if (request.headers.get('Origin') !== origin || new URL(request.url).origin !== origin)
    return new Response(null, {status: 403});

  const event = request.headers.get('X-Pack-Event');
  const source = request.headers.get('X-Pack-Source');
  if (!events.includes(event) || !['x', 'other'].includes(source))
    return new Response(null, {status: 400});

  // One atomic increment per action. Dates use UTC.
  await env.EVENTS.prepare(`
    INSERT INTO daily_events(day,source,follow_click,pack_unlock,prompt_copy)
    VALUES(date('now'),?,?,?,?)
    ON CONFLICT(day,source) DO UPDATE SET
      follow_click = follow_click + excluded.follow_click,
      pack_unlock = pack_unlock + excluded.pack_unlock,
      prompt_copy = prompt_copy + excluded.prompt_copy
  `).bind(source, ...events.map(name => Number(event === name))).run();
  return new Response(null, {status: 204});
}
