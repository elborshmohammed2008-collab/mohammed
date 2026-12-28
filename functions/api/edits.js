// تعديلات الأدمن: إخفاء درس، تغيير اسمه، حذف تفريغه. القراءة للجميع والتعديل بكلمة السر
const read = async env => (await env.LESSONS.get('edits', 'json')) || { hide: [], title: {}, del: {} };

export const onRequestGet = async ({ env }) =>
  Response.json(await read(env), { headers: { 'Cache-Control': 'no-store' } });

export const onRequestPost = async ({ request, env }) => {
  if (!env.ADMIN_KEY || request.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_KEY)
    return new Response('wrong key', { status: 401 });
  const b = await request.json().catch(() => null);
  if (!b) return new Response('bad data', { status: 400 });
  const e = await read(env);
  if (b.action === 'check') return Response.json(e);
  if (!/^[\w-]{11}$/.test(b.id) || !Number.isInteger(b.c) || b.c < 0 || b.c > 10)
    return new Response('bad data', { status: 400 });
  const k = b.c + ':' + b.id;
  if (b.action === 'hide') e.hide = [...new Set([...e.hide, k])];
  else if (b.action === 'show') e.hide = e.hide.filter(x => x !== k);
  else if (b.action === 'title' && String(b.title || '').trim()) e.title[k] = String(b.title).trim().slice(0, 200);
  else if (b.action === 'delT') { await env.LESSONS.delete('t:' + b.id); e.del[b.id] = Date.now(); }
  else return new Response('bad action', { status: 400 });
  await env.LESSONS.put('edits', JSON.stringify(e));
  return Response.json(e);
};
