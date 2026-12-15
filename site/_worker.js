const DEFAULT_SERVER = '194.153.216.153:25750';
const SKILLS = ['Mining','Excavation','Woodcutting','Farming','Fishing','Combat','Archery','Defense','Agility','Smithing','Enchanting','Alchemy','Construction','Exploration','Commerce','Runecrafting','Magika'];
const TIERS = ['Novice','Apprentice','Practitioner','Journeyman','Specialist','Expert','Master','Grandmaster','Legendary','Transcendent'];

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store', ...headers}});
}
function text(message, status = 200, headers = {}) {
  return new Response(message, {status, headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store', ...headers}});
}
function safeRedirect(url) { return Response.redirect(url, 302); }
function bytesToHex(bytes) { return [...bytes].map(b => b.toString(16).padStart(2,'0')).join(''); }
function randomHex(size = 32) { const bytes = new Uint8Array(size); crypto.getRandomValues(bytes); return bytesToHex(bytes); }
async function sha256(value) { const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)); return bytesToHex(new Uint8Array(digest)); }
function parseCookies(header = '') { return Object.fromEntries(header.split(';').map(part => part.trim()).filter(Boolean).map(part => { const i=part.indexOf('='); return i<0?[part,'']:[part.slice(0,i),decodeURIComponent(part.slice(i+1))]; })); }
function validUuid(value) { return /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(String(value || '')); }
function normalizeUuid(value) { return String(value || '').replace(/-/g,'').toLowerCase(); }
function validUsername(value) { return /^[A-Za-z0-9_]{3,16}$/.test(String(value || '')); }
function secureHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  headers.set('X-Frame-Options','DENY');
  headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  headers.set('Content-Security-Policy', "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; img-src 'self' data:; font-src 'self' https://fonts.gstatic.com; style-src 'self' https://fonts.googleapis.com; script-src 'self'; connect-src 'self' https://api.mcstatus.io https://discord.com https://discordapp.com; object-src 'none'; upgrade-insecure-requests");
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}
function bridgeAuthorized(request, env) {
  const token = env.BRIDGE_TOKEN;
  const header = request.headers.get('Authorization') || '';
  if (!token || !header.startsWith('Bearer ')) return false;
  const supplied = header.slice(7);
  if (supplied.length !== token.length) return false;
  let mismatch = 0;
  for (let i=0;i<token.length;i++) mismatch |= token.charCodeAt(i) ^ supplied.charCodeAt(i);
  return mismatch === 0;
}
function sessionCookie(token, maxAge = 2592000) {
  return `asteria_session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}
async function currentSession(request, env) {
  if (!env.DB) return null;
  const token = parseCookies(request.headers.get('Cookie') || '').asteria_session;
  if (!token) return null;
  const hash = await sha256(token);
  const row = await env.DB.prepare(`SELECT s.uuid, s.expires_at, p.username, p.overall_level, p.overall_xp, p.overall_rank_key, p.overall_rank_name, p.discord_username, p.is_public FROM sessions s JOIN players p ON p.uuid=s.uuid WHERE s.token_hash=? AND s.expires_at>?`).bind(hash, Date.now()).first();
  return row || null;
}
async function getPlayerSkills(env, uuid) {
  const result = await env.DB.prepare('SELECT skill_key, level, xp, updated_at FROM player_skills WHERE uuid=? ORDER BY skill_key').bind(uuid).all();
  return result.results || [];
}
async function getPlayerMasteries(env, uuid) {
  const result = await env.DB.prepare('SELECT skill_key, mastery_key, unlocked_at, reward_status FROM mastery_unlocks WHERE uuid=? ORDER BY unlocked_at DESC').bind(uuid).all();
  return result.results || [];
}
async function getPlayerAchievements(env, uuid) {
  const result = await env.DB.prepare('SELECT achievement_key, unlocked_at FROM achievements WHERE uuid=? ORDER BY unlocked_at DESC').bind(uuid).all();
  return result.results || [];
}
async function getPlayerPrayer(env, uuid) {
  const row = await env.DB.prepare('SELECT level, xp, points, unlocked_prayers_json, updated_at FROM player_prayer WHERE uuid=?').bind(uuid).first();
  if (!row) return null;
  let unlockedPrayers = [];
  try { unlockedPrayers = JSON.parse(row.unlocked_prayers_json || '[]'); } catch { unlockedPrayers = []; }
  return {level:row.level,xp:row.xp,points:row.points,unlockedPrayers:Array.isArray(unlockedPrayers)?unlockedPrayers:[],updatedAt:row.updated_at};
}
async function getPlayerEquipment(env, uuid) {
  const result = await env.DB.prepare('SELECT slot_key, item_key, display_name, rarity, updated_at FROM player_equipment WHERE uuid=? ORDER BY slot_key').bind(uuid).all();
  return result.results || [];
}
async function getPlayerAccessories(env, uuid) {
  const result = await env.DB.prepare('SELECT slot_key, item_key, display_name, rarity, updated_at FROM player_accessories WHERE uuid=? ORDER BY slot_key').bind(uuid).all();
  return result.results || [];
}
async function getStatus(env) {
  const address = env.MC_SERVER_ADDRESS || DEFAULT_SERVER;
  try {
    const endpoint = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(address)}`;
    const response = await fetch(endpoint, {headers:{'Accept':'application/json'}, cf:{cacheTtl:30,cacheEverything:true}});
    if (!response.ok) return json({configured:true,online:null,players:null,version:null,message:'The status provider did not return a usable response.'}, 200, {'Cache-Control':'public, max-age=20'});
    const data = await response.json();
    return json({configured:true,online: data.online === true, players: data.players ? {online:data.players.online ?? null,max:data.players.max ?? null} : null, version:data.version?.name_clean || data.version?.name || null, motd:data.motd?.clean || null, observedAt:new Date().toISOString()}, 200, {'Cache-Control':'public, max-age=30'});
  } catch {
    return json({configured:true,online:null,players:null,version:null,message:'The status provider could not be reached.'}, 200, {'Cache-Control':'public, max-age=15'});
  }
}
async function apiRoute(request, env, url) {
  const path = url.pathname;
  if (request.method === 'GET' && path === '/api/health') {
    let databaseConnected = false, schemaReady = false, bridgeState = null;
    if (env.DB) {
      try {
        const ping = await env.DB.prepare('SELECT 1 AS ok').first();
        databaseConnected = !!ping;
        if (databaseConnected) {
          const tables = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('players','bridge_state')").all();
          const names = new Set((tables.results || []).map(row => row.name));
          schemaReady = names.has('players') && names.has('bridge_state');
          if (schemaReady) bridgeState = await env.DB.prepare('SELECT plugin_version,last_seen,last_sync,synced_players FROM bridge_state WHERE id=1').first();
        }
      } catch { databaseConnected = false; }
    }
    const lastSeen = bridgeState?.last_seen ?? null;
    return json({
      ok:true,
      databaseConfigured:!!env.DB,
      databaseConnected,
      schemaReady,
      bridgeConfigured:!!env.BRIDGE_TOKEN,
      bridgeOnline:lastSeen != null && Date.now()-lastSeen <= 5*60*1000,
      bridgeLastSeen:lastSeen,
      bridgeLastSync:bridgeState?.last_sync ?? null,
      bridgePluginVersion:bridgeState?.plugin_version ?? null,
      syncedPlayers:bridgeState?.synced_players ?? 0,
      authConfigured:!!(env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET),
      serverConfigured:!!(env.MC_SERVER_ADDRESS || DEFAULT_SERVER),
      storeReady:!!env.TEBEX_STORE_URL
    });
  }
  if (request.method === 'GET' && path === '/api/status') return getStatus(env);
  if (request.method === 'GET' && path === '/api/config') {
    const tebex = safeHttpsUrl(env.TEBEX_STORE_URL);
    const discord = safeDiscordInvite(env.DISCORD_INVITE_URL);
    return json({serverAddress:env.MC_SERVER_ADDRESS || DEFAULT_SERVER,storeReady:!!tebex,storeUrl:tebex,discordInviteUrl:discord});
  }
  if (request.method === 'GET' && path === '/api/store') {
    const storeUrl = safeHttpsUrl(env.TEBEX_STORE_URL);
    return json({ready:!!storeUrl,url:storeUrl,status:storeUrl?'published':'private',message:storeUrl?'The official Asteria storefront is available.':'The Asteria storefront is still private. Checkout remains disabled.'});
  }
  if (request.method === 'GET' && path === '/api/auth/me') {
    const session = await currentSession(request, env);
    if (!session) return json({authenticated:false});
    return json({authenticated:true,player:{uuid:session.uuid,username:session.username,overallLevel:session.overall_level,overallXp:session.overall_xp,overallRankKey:session.overall_rank_key,overallRankName:session.overall_rank_name,discordUsername:session.discord_username,isPublic:session.is_public === 1,skills:await getPlayerSkills(env,session.uuid),masteries:await getPlayerMasteries(env,session.uuid),achievements:await getPlayerAchievements(env,session.uuid),prayer:await getPlayerPrayer(env,session.uuid),equipment:await getPlayerEquipment(env,session.uuid),accessories:await getPlayerAccessories(env,session.uuid)}});
  }
  if (request.method === 'POST' && path === '/api/auth/logout') {
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return json({error:'Origin not allowed.'},403);
    const token = parseCookies(request.headers.get('Cookie') || '').asteria_session;
    if (token && env.DB) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(token)).run();
    return new Response(JSON.stringify({ok:true}), {headers:{'Content-Type':'application/json','Set-Cookie':sessionCookie('',0),'Cache-Control':'no-store'}});
  }
  if (request.method === 'POST' && path === '/api/account/privacy') {
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return json({error:'Origin not allowed.'},403);
    if (!env.DB) return json({error:'Database binding DB is missing.'},503);
    const session = await currentSession(request,env);
    if (!session) return json({error:'Sign-in required.'},401);
    let body; try { body = await request.json(); } catch { return json({error:'Invalid JSON body.'},400); }
    if (typeof body.isPublic !== 'boolean') return json({error:'isPublic must be true or false.'},400);
    await env.DB.prepare('UPDATE players SET is_public=?, updated_at=? WHERE uuid=?').bind(body.isPublic ? 1 : 0,Date.now(),session.uuid).run();
    return json({ok:true,isPublic:body.isPublic});
  }
  if (request.method === 'GET' && path === '/api/leaderboards') {
    if (!env.DB) return json({ready:false,rows:[],message:'The player database has not been connected yet.'});
    const skill = url.searchParams.get('skill') || 'overall';
    if (skill === 'overall') {
      const result = await env.DB.prepare('SELECT username, overall_level AS level, overall_xp AS xp, overall_rank_key AS rank_key, overall_rank_name AS rank_name FROM players WHERE is_public=1 ORDER BY overall_level DESC, overall_xp DESC LIMIT 25').all();
      return json({ready:true,skill,rows:result.results || []}, 200, {'Cache-Control':'public, max-age=30'});
    }
    if (!SKILLS.includes(skill)) return json({ready:false,rows:[],message:'Unknown discipline.'},400);
    const result = await env.DB.prepare('SELECT p.username, s.level, s.xp, s.rank_key, s.rank_name FROM player_skills s JOIN players p ON p.uuid=s.uuid WHERE s.skill_key=? AND p.is_public=1 ORDER BY s.level DESC, s.xp DESC LIMIT 25').bind(skill).all();
    return json({ready:true,skill,rows:result.results || []},200,{'Cache-Control':'public, max-age=30'});
  }
  if (request.method === 'GET' && path === '/api/player') {
    if (!env.DB) return json({found:false,message:'Player records are not connected yet.'},503);
    const name = url.searchParams.get('name');
    const uuid = url.searchParams.get('uuid');
    if (!name && !uuid) return json({found:false,message:'Provide a player name or UUID.'},400);
    const record = uuid ? await env.DB.prepare('SELECT uuid, username, overall_level, overall_xp, overall_rank_key, overall_rank_name, first_joined, last_seen FROM players WHERE uuid=? AND is_public=1').bind(normalizeUuid(uuid)).first() : await env.DB.prepare('SELECT uuid, username, overall_level, overall_xp, overall_rank_key, overall_rank_name, first_joined, last_seen FROM players WHERE username=? COLLATE NOCASE AND is_public=1').bind(name).first();
    if (!record) return json({found:false,message:'No public adventurer record was found.'},404);
    const player = {username:record.username,overall_level:record.overall_level,overall_xp:record.overall_xp,overall_rank_key:record.overall_rank_key,overall_rank_name:record.overall_rank_name,first_joined:record.first_joined,last_seen:record.last_seen};
    return json({found:true,player,skills:await getPlayerSkills(env,record.uuid),masteries:await getPlayerMasteries(env,record.uuid),achievements:await getPlayerAchievements(env,record.uuid),prayer:await getPlayerPrayer(env,record.uuid),equipment:await getPlayerEquipment(env,record.uuid),accessories:await getPlayerAccessories(env,record.uuid)});
  }
  if (request.method === 'POST' && path === '/api/bridge/link-code') {
    if (!bridgeAuthorized(request,env)) return json({error:'Unauthorized'},401);
    if (!env.DB) return json({error:'Database binding DB is missing.'},503);
    let body; try { body = await request.json(); } catch { return json({error:'Invalid JSON body.'},400); }
    const uuid = normalizeUuid(body.uuid);
    const username = String(body.username || '');
    if (!validUuid(body.uuid) || !validUsername(username)) return json({error:'A valid Minecraft UUID and username are required.'},400);
    const code = randomHex(4).slice(0,6).toUpperCase();
    const codeHash = await sha256(code);
    const now = Date.now();
    await env.DB.prepare(`INSERT INTO players (uuid, username, updated_at) VALUES (?, ?, ?) ON CONFLICT(uuid) DO UPDATE SET username=excluded.username, updated_at=excluded.updated_at`).bind(uuid,username,now).run();
    await env.DB.prepare('DELETE FROM link_codes WHERE uuid=? OR expires_at<?').bind(uuid,now).run();
    await env.DB.prepare('INSERT INTO link_codes (code_hash, uuid, username, expires_at, created_at) VALUES (?, ?, ?, ?, ?)').bind(codeHash,uuid,username,now+10*60*1000,now).run();
    return json({ok:true,code,expiresInSeconds:600,instructions:'Enter this code on the Asteria website and continue with Discord. The code is single-use.'});
  }
  if (request.method === 'POST' && path === '/api/bridge/sync') {
    if (!bridgeAuthorized(request,env)) return json({error:'Unauthorized'},401);
    if (!env.DB) return json({error:'Database binding DB is missing.'},503);
    let body; try { body = await request.json(); } catch { return json({error:'Invalid JSON body.'},400); }
    if (!body || typeof body !== 'object' || !Array.isArray(body.players) || body.players.length > 100) return json({error:'players must be an array of no more than 100 records.'},400);
    const now = Date.now(); let synced = 0;
    for (const player of body.players) {
      if (!player || typeof player !== 'object' || !validUuid(player.uuid) || !validUsername(player.username)) continue;
      const uuid = normalizeUuid(player.uuid);
      const overallLevel = clampInt(player.overallLevel,1,1000,1);
      const overallXp = clampInt(player.overallXp,0,Number.MAX_SAFE_INTEGER,0);
      const lastSeen = player.lastSeen == null ? null : clampInt(player.lastSeen,0,Number.MAX_SAFE_INTEGER,now);
      const rankKey = safeKey(player.overallRankKey,64);
      const rankName = safeLabel(player.overallRankName,80);
      await env.DB.prepare(`INSERT INTO players (uuid, username, overall_level, overall_xp, overall_rank_key, overall_rank_name, first_joined, last_seen, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(uuid) DO UPDATE SET username=excluded.username, overall_level=excluded.overall_level, overall_xp=excluded.overall_xp, overall_rank_key=COALESCE(excluded.overall_rank_key,players.overall_rank_key), overall_rank_name=COALESCE(excluded.overall_rank_name,players.overall_rank_name), last_seen=COALESCE(excluded.last_seen, players.last_seen), updated_at=excluded.updated_at
        WHERE players.username != excluded.username OR players.overall_level != excluded.overall_level OR players.overall_xp != excluded.overall_xp OR (excluded.overall_rank_key IS NOT NULL AND players.overall_rank_key IS NOT excluded.overall_rank_key) OR (excluded.overall_rank_name IS NOT NULL AND players.overall_rank_name IS NOT excluded.overall_rank_name) OR (excluded.last_seen IS NOT NULL AND players.last_seen IS NOT excluded.last_seen)`).bind(uuid,player.username,overallLevel,overallXp,rankKey,rankName,Number(player.firstJoined || now),lastSeen,now).run();
      const skills = player.skills && typeof player.skills === 'object' ? player.skills : {};
      for (const skill of SKILLS) {
        const stat = skills[skill]; if (!stat || typeof stat !== 'object') continue;
        await env.DB.prepare(`INSERT INTO player_skills (uuid, skill_key, level, xp, rank_key, rank_name, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(uuid, skill_key) DO UPDATE SET level=excluded.level, xp=excluded.xp, rank_key=COALESCE(excluded.rank_key,player_skills.rank_key), rank_name=COALESCE(excluded.rank_name,player_skills.rank_name), updated_at=excluded.updated_at
          WHERE player_skills.level != excluded.level OR player_skills.xp != excluded.xp OR (excluded.rank_key IS NOT NULL AND player_skills.rank_key IS NOT excluded.rank_key) OR (excluded.rank_name IS NOT NULL AND player_skills.rank_name IS NOT excluded.rank_name)`).bind(uuid,skill,clampInt(stat.level,0,100,0),clampInt(stat.xp,0,Number.MAX_SAFE_INTEGER,0),safeKey(stat.rankKey,64),safeLabel(stat.rankName,80),now).run();
      }
      for (const mastery of Array.isArray(player.masteries) ? player.masteries.slice(0,165) : []) {
        if (!mastery || typeof mastery !== 'object' || !SKILLS.includes(mastery.skill) || !TIERS.includes(mastery.tier)) continue;
        await env.DB.prepare(`INSERT INTO mastery_unlocks (uuid, skill_key, mastery_key, unlocked_at, reward_status) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(uuid, skill_key, mastery_key) DO UPDATE SET reward_status=excluded.reward_status WHERE mastery_unlocks.reward_status != excluded.reward_status`).bind(uuid,mastery.skill,mastery.tier,clampInt(mastery.unlockedAt,0,Number.MAX_SAFE_INTEGER,now),safeKey(mastery.rewardStatus,40) || 'status_unmapped').run();
      }
      for (const achievement of Array.isArray(player.achievements) ? player.achievements.slice(0,100) : []) {
        if (!achievement || typeof achievement !== 'object') continue;
        const key = safeKey(achievement.key,80); if (!key) continue;
        await env.DB.prepare('INSERT OR IGNORE INTO achievements (uuid, achievement_key, unlocked_at) VALUES (?, ?, ?)').bind(uuid,key,clampInt(achievement.unlockedAt,0,Number.MAX_SAFE_INTEGER,now)).run();
      }
      if (player.prayer && typeof player.prayer === 'object') {
        const unlocked = Array.isArray(player.prayer.unlockedPrayers) ? player.prayer.unlockedPrayers.slice(0,100).map(item => safeKey(item,80)).filter(Boolean) : [];
        await env.DB.prepare(`INSERT INTO player_prayer (uuid, level, xp, points, unlocked_prayers_json, updated_at) VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(uuid) DO UPDATE SET level=excluded.level, xp=excluded.xp, points=excluded.points, unlocked_prayers_json=excluded.unlocked_prayers_json, updated_at=excluded.updated_at`).bind(uuid,clampInt(player.prayer.level,1,1000,1),clampInt(player.prayer.xp,0,Number.MAX_SAFE_INTEGER,0),clampInt(player.prayer.points,0,1000000,0),JSON.stringify(unlocked),now).run();
      }
      for (const [field,table,limit] of [['equipment','player_equipment',16],['accessories','player_accessories',32]]) {
        if (!Array.isArray(player[field])) continue;
        const entries = player[field].slice(0,limit);
        const statements = [env.DB.prepare(`DELETE FROM ${table} WHERE uuid=?`).bind(uuid)];
        for (const item of entries) {
          if (!item || typeof item !== 'object') continue;
          const slot = safeKey(item.slot,48), itemKey = safeKey(item.itemKey,96), displayName = safeLabel(item.displayName,80);
          if (!slot || !itemKey || !displayName) continue;
          statements.push(env.DB.prepare(`INSERT INTO ${table} (uuid, slot_key, item_key, display_name, rarity, updated_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(uuid,slot,itemKey,displayName,safeLabel(item.rarity,32),now));
        }
        await env.DB.batch(statements);
      }
      synced++;
    }
    const pluginVersion = safeLabel(body.pluginVersion,48);
    await env.DB.prepare(`INSERT INTO bridge_state (id, plugin_version, last_seen, last_sync, synced_players, updated_at) VALUES (1, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET plugin_version=COALESCE(excluded.plugin_version,bridge_state.plugin_version), last_seen=excluded.last_seen, last_sync=excluded.last_sync, synced_players=excluded.synced_players, updated_at=excluded.updated_at`).bind(pluginVersion,now,now,synced,now).run();
    return json({ok:true,synced,received:body.players.length,pluginVersion,updatedAt:now});
  }
  return json({error:'Not found'},404);
}
function clampInt(value,min,max,fallback) { const n=Number(value); if (!Number.isFinite(n)) return fallback; return Math.min(max,Math.max(min,Math.floor(n))); }
function safeKey(value,max=80) { const s=String(value || '').trim(); return s.length>0 && s.length<=max && /^[A-Za-z0-9_.:-]+$/.test(s) ? s : null; }
function safeLabel(value,max=80) { const s=String(value || '').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,max); return s || null; }
function safeHttpsUrl(value) { try { const u=new URL(String(value || '')); return u.protocol==='https:' && (u.hostname==='tebex.io' || u.hostname.endsWith('.tebex.io') || u.hostname==='tebex.store' || u.hostname.endsWith('.tebex.store')) ? u.toString() : null; } catch { return null; } }
function safeDiscordInvite(value) { try { const u=new URL(String(value || '')); return u.protocol==='https:' && (u.hostname==='discord.gg' || u.hostname==='discord.com' || u.hostname==='www.discord.com') && (u.pathname.startsWith('/')) ? u.toString() : null; } catch { return null; } }

async function authRoute(request, env, url) {
  if (!env.DB || !env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET) return text('Asteria account linking is not configured yet. The website can be browsed, but account linking is not active.',503);
  if (request.method === 'GET' && url.pathname === '/auth/discord/start') {
    const code = String(url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if (code.length < 6 || code.length > 8) return safeRedirect(`${url.origin}/#account?error=invalid-code`);
    const codeHash = await sha256(code);
    const now = Date.now();
    const link = await env.DB.prepare('SELECT code_hash FROM link_codes WHERE code_hash=? AND expires_at>? AND used_at IS NULL').bind(codeHash,now).first();
    if (!link) return safeRedirect(`${url.origin}/#account?error=expired-code`);
    const state = randomHex(24);
    await env.DB.prepare('INSERT INTO oauth_states (state_hash, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(await sha256(state),codeHash,now+10*60*1000,now).run();
    const redirectUri = new URL('/auth/discord/callback',url.origin).toString();
    const authorize = new URL('https://discord.com/oauth2/authorize');
    authorize.searchParams.set('client_id',env.DISCORD_CLIENT_ID);
    authorize.searchParams.set('redirect_uri',redirectUri);
    authorize.searchParams.set('response_type','code');
    authorize.searchParams.set('scope','identify');
    authorize.searchParams.set('state',state);
    return new Response(null,{status:302,headers:{'Location':authorize.toString(),'Set-Cookie':`asteria_oauth_state=${encodeURIComponent(state)}; HttpOnly; Secure; SameSite=Lax; Path=/auth/discord/callback; Max-Age=600`,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
  }
  if (request.method === 'GET' && url.pathname === '/auth/discord/callback') {
    const authCode = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const browserState = parseCookies(request.headers.get('Cookie') || '').asteria_oauth_state;
    if (!authCode || !state || !browserState || browserState !== state) return new Response(null,{status:302,headers:{'Location':`${url.origin}/#account?error=discord-cancelled`,'Set-Cookie':'asteria_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/auth/discord/callback; Max-Age=0','Cache-Control':'no-store'}});
    const stateHash = await sha256(state);
    const stateRow = await env.DB.prepare('SELECT code_hash FROM oauth_states WHERE state_hash=? AND expires_at>?').bind(stateHash,Date.now()).first();
    await env.DB.prepare('DELETE FROM oauth_states WHERE state_hash=?').bind(stateHash).run();
    if (!stateRow) return safeRedirect(`${url.origin}/#account?error=expired-state`);
    const redirectUri = new URL('/auth/discord/callback',url.origin).toString();
    const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','Accept':'application/json'},body:new URLSearchParams({client_id:env.DISCORD_CLIENT_ID,client_secret:env.DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code:authCode,redirect_uri:redirectUri})});
    if (!tokenResponse.ok) return safeRedirect(`${url.origin}/#account?error=discord-token`);
    const tokenData = await tokenResponse.json();
    const userResponse = await fetch('https://discord.com/api/v10/users/@me',{headers:{'Authorization':`Bearer ${tokenData.access_token}`,'Accept':'application/json'}});
    if (!userResponse.ok) return safeRedirect(`${url.origin}/#account?error=discord-user`);
    const discordUser = await userResponse.json();
    const link = await env.DB.prepare('SELECT uuid FROM link_codes WHERE code_hash=? AND expires_at>? AND used_at IS NULL').bind(stateRow.code_hash,Date.now()).first();
    if (!link) return safeRedirect(`${url.origin}/#account?error=expired-code`);
    const conflict = await env.DB.prepare('SELECT uuid FROM players WHERE discord_id=? AND uuid<>?').bind(String(discordUser.id),link.uuid).first();
    if (conflict) return safeRedirect(`${url.origin}/#account?error=discord-already-linked`);
    await env.DB.prepare('UPDATE players SET discord_id=?, discord_username=?, updated_at=? WHERE uuid=?').bind(String(discordUser.id),String(discordUser.global_name || discordUser.username || 'Discord user').slice(0,80),Date.now(),link.uuid).run();
    await env.DB.prepare('UPDATE link_codes SET used_at=? WHERE code_hash=?').bind(Date.now(),stateRow.code_hash).run();
    const sessionToken = randomHex(32);
    const sessionHash = await sha256(sessionToken);
    await env.DB.prepare('INSERT INTO sessions (token_hash, uuid, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(sessionHash,link.uuid,Date.now()+30*24*60*60*1000,Date.now()).run();
    const headers = new Headers({'Location':`${url.origin}/#account?linked=1`,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
    headers.append('Set-Cookie', sessionCookie(sessionToken));
    headers.append('Set-Cookie', 'asteria_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/auth/discord/callback; Max-Age=0');
    return new Response(null,{status:302,headers});
  }
  return text('Not found',404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) return secureHeaders(await apiRoute(request,env,url));
      if (url.pathname.startsWith('/auth/')) return secureHeaders(await authRoute(request,env,url));
      return secureHeaders(await env.ASSETS.fetch(request));
    } catch (error) {
      return secureHeaders(json({error:'Asteria service error',message:'The request could not be completed.'},500));
    }
  }
};
