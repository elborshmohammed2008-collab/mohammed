// GET: قائمة الدروس المفرّغة، أو ?v=ID لنص التفريغ. POST: رفع تفريغ (بكلمة السر فقط)
export const onRequestGet = async ({ request, env }) => {
  const id = new URL(request.url).searchParams.get('v');
  if (!id) {
    const ids = [];
    let cursor;
    do {
      const page = await env.LESSONS.list({ prefix: 't:', cursor });
      ids.push(...page.keys.map(k => k.name.slice(2)));
      cursor = page.list_complete ? null : page.cursor;
    } while (cursor);
    return Response.json(ids, { headers: { 'Cache-Control': 'no-store' } });
  }
  const text = await env.LESSONS.get('t:' + id);
  return text ? new Response(text) : new Response('ما في تفريغ لهذا الدرس', { status: 404 });
};

export const onRequestPost = async ({ request, env }) => {
  if (!env.ADMIN_KEY || request.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_KEY)
    return new Response('wrong key', { status: 401 });
  const b = await request.json().catch(() => null);
  if (!b || !/^[\w-]{11}$/.test(b.id) || typeof b.text !== 'string' || !b.text.trim())
    return new Response('bad data', { status: 400 });
  await env.LESSONS.put('t:' + b.id, b.text);
  return new Response('saved');
};

// DELETE ?v=ID: حذف تفريغ (بكلمة السر فقط)
export const onRequestDelete = async ({ request, env }) => {
  if (!env.ADMIN_KEY || request.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_KEY)
    return new Response('wrong key', { status: 401 });
  const id = new URL(request.url).searchParams.get('v') || '';
  if (!/^[\w-]{11}$/.test(id)) return new Response('bad id', { status: 400 });
  await env.LESSONS.delete('t:' + id);
  return new Response('deleted');
};
