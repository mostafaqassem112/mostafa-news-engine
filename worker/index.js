// Hourly-ish cron + manual rebuild endpoint. The build itself runs in GitHub Actions.
const API = "https://api.github.com";

function ghHeaders(env) {
  return {
    authorization: `Bearer ${env.GH_TOKEN}`,
    accept: "application/vnd.github+json",
    "user-agent": "news-cron",
    "content-type": "application/json",
  };
}

// is a build already queued or running? then a new dispatch would just pile up
async function busy(env) {
  for (const status of ["in_progress", "queued"]) {
    const res = await fetch(
      `${API}/repos/${env.REPO}/actions/workflows/hourly.yml/runs?per_page=1&status=${status}`,
      { headers: ghHeaders(env) }
    );
    if (!res.ok) continue;
    const data = await res.json();
    if ((data.workflow_runs || []).length) return true;
  }
  return false;
}

async function dispatch(env, force) {
  if (!force && (await busy(env))) {
    console.log("build already running, skipping");
    return { status: 200, ok: true, skipped: true };
  }
  const res = await fetch(
    `${API}/repos/${env.REPO}/actions/workflows/hourly.yml/dispatches`,
    { method: "POST", headers: ghHeaders(env), body: JSON.stringify({ ref: env.BRANCH || "main" }) }
  );
  const body = (await res.text()).slice(0, 300);
  console.log("dispatch", res.status, body);
  return { status: res.status, ok: res.ok, body };
}

async function genImage(env, prompt, seed) {
  const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
    prompt: prompt.slice(0, 400),
    steps: 4,
    seed: seed || 1,
  });
  const b64 = r.image;
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return bin;
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(dispatch(env, false));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok\n");
    if (url.pathname === "/rebuild") {
      const key = url.searchParams.get("key") || request.headers.get("x-rebuild-key");
      if (!env.REBUILD_KEY || key !== env.REBUILD_KEY) return new Response("forbidden\n", { status: 403 });
      const force = url.searchParams.get("force") === "1";
      const r = await dispatch(env, force);
      return new Response(JSON.stringify(r), { status: r.ok ? 200 : 502, headers: { "content-type": "application/json" } });
    }
    if (url.pathname === "/gen") {
      const key = url.searchParams.get("key") || request.headers.get("x-rebuild-key");
      if (!env.REBUILD_KEY || key !== env.REBUILD_KEY) return new Response("forbidden\n", { status: 403 });
      const prompt = url.searchParams.get("prompt") || "";
      const seed = parseInt(url.searchParams.get("seed") || "1", 10);
      if (!prompt) return new Response("prompt required\n", { status: 400 });
      try {
        const bytes = await genImage(env, prompt, seed);
        return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" } });
      } catch (e) {
        return new Response(JSON.stringify({ error: String(e).slice(0, 200) }), { status: 502, headers: { "content-type": "application/json" } });
      }
    }
    if (url.pathname === "/status") {
      const r = await fetch(`${API}/repos/${env.REPO}/actions/workflows/hourly.yml/runs?per_page=3`, { headers: ghHeaders(env) });
      const d = await r.json();
      const runs = (d.workflow_runs || []).map(x => ({ status: x.status, conclusion: x.conclusion, created: x.created_at }));
      return new Response(JSON.stringify({ busy: await busy(env), runs }, null, 1), { headers: { "content-type": "application/json" } });
    }
    return new Response("news-cron: /health, /status, /rebuild?key=...\n", { status: 404 });
  },
};
