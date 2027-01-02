// روابط سلايدات المحاضرات على Drive: كود الفيديو => كود الملف
const read = async env => (await env.LESSONS.get('pdfs', 'json')) || {};

export const onRequestGet = async ({ env }) =>
  Response.json(await read(env), { headers: { 'Cache-Control': 'no-store' } });

export const onRequestPost = async ({ request, env }) => {
  if (!env.ADMIN_KEY || request.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_KEY)
    return new Response('wrong key', { status: 401 });
  const b = await request.json().catch(() => null);
  if (!b || typeof b !== 'object') return new Response('bad data', { status: 400 });
  const all = await read(env);
  for (const [v, f] of Object.entries(b))
    if (/^[\w-]{11}$/.test(v) && /^[\w-]{20,100}$/.test(f)) all[v] = f;
  await env.LESSONS.put('pdfs', JSON.stringify(all));
  return Response.json({ total: Object.keys(all).length });
};
