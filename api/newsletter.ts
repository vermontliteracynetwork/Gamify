// Newsletter sign-up (owner, 2026-12-06: "newsletter at launch and blog posts
// sent as emails"). An adult leaves an email and says yes to the newsletter;
// it is stored for the owner's Email designer (list: Newsletter). Only the
// email and where it came from are kept. Needs migration 0024 and the
// Supabase env (VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) in Vercel.
const SB_URL = process.env.VITE_SUPABASE_URL;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as { email?: unknown; consent?: unknown; source?: unknown; website?: unknown; unsubscribe?: unknown };
  // A hidden field people never fill: a bot that fills it is thanked and ignored.
  if (typeof body.website === 'string' && body.website) return Response.json({ ok: true });
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 120) : '';
  const source = typeof body.source === 'string' ? body.source.replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'blog' : 'blog';
  // Unsubscribe (every email's footer links to /unsubscribe): marks the email off the list.
  if (body.unsubscribe === true) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ problem: 'invalid' }, { status: 400 });
    if (!SB_URL || !SERVICE) return Response.json({ problem: 'setup' }, { status: 503 });
    const off = await fetch(`${SB_URL}/rest/v1/newsletter_signups?email=eq.${encodeURIComponent(email)}`, {
      method: 'PATCH', headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }),
    });
    return off.ok ? Response.json({ ok: true }) : Response.json({ problem: 'save' }, { status: 502 });
  }
  if (body.consent !== true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ problem: 'invalid' }, { status: 400 });
  if (!SB_URL || !SERVICE) return Response.json({ problem: 'setup' }, { status: 503 });
  const res = await fetch(`${SB_URL}/rest/v1/newsletter_signups?on_conflict=email`, {
    method: 'POST',
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ email, source, unsubscribed_at: null }),
  });
  if (!res.ok) return Response.json({ problem: 'save' }, { status: 502 });
  return Response.json({ ok: true });
}
