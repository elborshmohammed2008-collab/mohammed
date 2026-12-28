// GET: يرجّع الدروس للطلاب. POST: يضيف دروس (بكلمة السر فقط)
const read = async env => (await env.LESSONS.get('list', 'json')) || [];

export const onRequestGet = async ({ env }) =>
  Response.json(await read(env), { headers: { 'Cache-Control': 'no-store' } });

export const onRequestPost = async ({ request, env }) => {
  if (!env.ADMIN_KEY || request.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_KEY)
    return new Response('wrong key', { status: 401 });
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body) || body.length > 2000) return new Response('bad data', { status: 400 });

  const all = new Map((await read(env)).map(x => [x.c + ':' + x.id, x]));
  const before = all.size;
  let timed = 0;
  for (const x of body) {
    if (!x || !Number.isInteger(x.c) || x.c < 0 || x.c > 10 || !/^[\w-]{11}$/.test(x.id)) continue;
    const key = x.c + ':' + x.id;
    if (!all.has(key)) all.set(key, { c: x.c, id: x.id, title: String(x.title).slice(0, 200) });
    const old = all.get(key); // المدة بالثواني، بتنضاف حتى للدروس القديمة
    if (Number.isInteger(x.d) && x.d > 0 && x.d < 86400 && old.d !== x.d) { old.d = x.d; timed++; }
  }
  if (all.size > before || timed) await env.LESSONS.put('list', JSON.stringify([...all.values()]));
  return Response.json({ added: all.size - before, timed });
};
