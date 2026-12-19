// Hourly cron + manual rebuild endpoint. The build itself runs in GitHub Actions.
async function dispatch(env) {
  const res = await fetch(
    `https://api.github.com/repos/${env.REPO}/actions/workflows/hourly.yml/dispatches`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.GH_TOKEN}`,
        accept: "application/vnd.github+json",
        "user-agent": "news-cron",
        "content-type": "application/json",
      },
      body: JSON.stringify({ ref: env.BRANCH || "main" }),
    }
  );
  const body = (await res.text()).slice(0, 300);
  console.log("dispatch", res.status, body);
  return { status: res.status, ok: res.ok, body };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(dispatch(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok\n");
    if (url.pathname === "/rebuild") {
      const key = url.searchParams.get("key") || request.headers.get("x-rebuild-key");
      if (!env.REBUILD_KEY || key !== env.REBUILD_KEY) return new Response("forbidden\n", { status: 403 });
      const r = await dispatch(env);
      return new Response(JSON.stringify(r), { status: r.ok ? 200 : 502, headers: { "content-type": "application/json" } });
    }
    return new Response("news-cron: /health, /rebuild?key=...\n", { status: 404 });
  },
};
