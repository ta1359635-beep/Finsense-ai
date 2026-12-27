const hits = new Map<string, number>();

export function limited(req: Request) {
  const day = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const userKey = `${day}:${ip}`;
  const allKey = `${day}:all`;

  const user = hits.get(userKey) ?? 0;
  const all = hits.get(allKey) ?? 0;
  if (user >= 10 || all >= 40) return true;

  hits.set(userKey, user + 1);
  hits.set(allKey, all + 1);
  return false;
}