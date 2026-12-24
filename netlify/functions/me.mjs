import { json, options, requireWorkspace } from './_supabase.mjs';

function appRole(role) {
  if (role === 'platform_owner' || role === 'client_admin') return 'admin';
  if (role === 'reviewer') return 'editor';
  if (role === 'viewer') return 'writer';
  if (role === 'sdr_manager') return 'sdr_manager';
  if (role === 'sdr') return 'sdr';
  if (role === 'bdm') return 'bdm';
  return role || 'writer';
}

export default async (req) => {
  if (req.method === 'OPTIONS') return options();
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch (e) { body = {}; }

  const auth = await requireWorkspace(req, body);
  if (auth.error) return auth.error;

  const { data: client, error } = await auth.supabase
    .from('clients')
    .select('id, name, slug, status, plan')
    .eq('id', auth.clientId)
    .maybeSingle();
  if (error) return json({ error: 'Workspace unavailable' }, 503);
  if (!client) return json({ error: 'No active client access' }, 403);

  return json({
    user: {
      id: auth.user.id,
      email: auth.user.email,
      name: auth.user.user_metadata?.name || auth.user.email,
      role: appRole(auth.membership.role),
      platformRole: auth.membership.role,
      permissions: Array.isArray(auth.membership.permissions) ? auth.membership.permissions : [],
      sites: ['obtained', 'nevis'],
    },
    membership: auth.membership,
    client,
  });
};

export const config = {
  path: '/api/me',
};
