const MAX_BODY_BYTES = 16 * 1024;

async function readSubmission(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === "string" || Buffer.isBuffer(req.body)) {
    if (Buffer.byteLength(req.body) > MAX_BODY_BYTES) return null;
    return JSON.parse(req.body);
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

module.exports = async function contact(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  if (req.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
    return res.status(415).end();
  }

  let submission;
  try {
    submission = await readSubmission(req);
  } catch {
    return res.status(400).end();
  }

  const { name, email, message } = submission ?? {};
  if (typeof name !== "string" || !name.trim() || name.length > 200 ||
      typeof email !== "string" || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email.trim()) ||
      typeof message !== "string" || !message.trim() || message.length > 5000) {
    return res.status(400).end();
  }

  const projectId = process.env.REACT_APP_SANITY_PROJECT_ID;
  const token = process.env.SANITY_WRITE_TOKEN || process.env.REACT_APP_SANITY_TOKEN;
  if (!projectId || !token) {
    return res.status(503).end();
  }

  try {
    const result = await fetch(`https://${projectId}.api.sanity.io/v2022-02-01/data/mutate/production`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mutations: [{
          create: {
            _type: "contact",
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
          },
        }],
      }),
      signal: AbortSignal.timeout(10000),
    });
    return res.status(result.ok ? 204 : 502).end();
  } catch {
    return res.status(502).end();
  }
};
