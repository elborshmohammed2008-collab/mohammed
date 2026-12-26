// عنوان الفيديو على يوتيوب من معرّفه: /api/yt?v=ID
export async function onRequestGet({ request }) {
  const v = new URL(request.url).searchParams.get('v') || '';
  if (!/^[\w-]{11}$/.test(v)) return new Response('bad id', { status: 400 });
  const r = await fetch('https://www.youtube.com/oembed?format=json&url=https://youtu.be/' + v);
  if (!r.ok) return new Response('not found', { status: 404 });
  const { title } = await r.json();
  return Response.json({ title }, { headers: { 'Cache-Control': 'public, max-age=86400' } });
}
