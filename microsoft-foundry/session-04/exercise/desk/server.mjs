import http from "node:http";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";

const run = promisify(execFile);
const address = "http://127.0.0.1:5194";
const project = process.env.COLLECTION_PROJECT;
const version = process.env.COLLECTION_VERSION;
if (!project || !version)
  throw new Error("Start this page with Start-Exercise.ps1.");
const agent = project + "/agents/collection-assistant/endpoint";
let token;
let expiry = 0;

async function bearer() {
  if (Date.now() >= expiry) {
    const args = [
      "account",
      "get-access-token",
      "--resource",
      "https://ai.azure.com",
      "-o",
      "json",
    ];
    const command =
      process.platform === "win32"
        ? [process.env.ComSpec, ["/d", "/c", "az " + args.join(" ")]]
        : ["az", args];
    const result = JSON.parse(
      (await run(...command, { windowsHide: true })).stdout,
    );
    token = result.accessToken;
    expiry = Math.min(
      Date.now() + 120000,
      Number(result.expires_on || 0) * 1000 - 60000,
    );
  }
  return "Bearer " + token;
}

const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/speech.js", ["speech.js", "text/javascript"]],
  ["/style.css", ["style.css", "text/css"]],
]);
const server = http.createServer(async (req, res) => {
  const json = (code, body) => {
    res.writeHead(code, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(body));
  };
  try {
    if (req.headers.host !== "127.0.0.1:5194")
      return json(403, { detail: "Use the local exercise URL." });
    if (req.method === "GET" && files.has(req.url)) {
      const [file, type] = files.get(req.url);
      const data = await readFile(new URL(file, import.meta.url));
      res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
      return res.end(data);
    }
    if (req.method === "GET" && req.url === "/info")
      return json(200, {
        version,
        project: new URL(project).pathname.split("/").pop(),
      });
    if (req.method !== "POST" || !["/session", "/invoke"].includes(req.url))
      return json(404, {});
    if (
      req.headers.origin !== address ||
      req.headers["content-type"] !== "application/json"
    )
      return json(403, { detail: "Reopen the exercise page." });
    let bytes = 0;
    const chunks = [];
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 1500000)
        return json(413, { detail: "Record a shorter question." });
      chunks.push(chunk);
    }
    const { session, ...body } = JSON.parse(Buffer.concat(chunks).toString());
    const creating = req.url === "/session";
    if (
      !creating &&
      (typeof session !== "string" || !session || session.length > 250)
    )
      return json(400, { detail: "Start a new conversation." });
    const path = creating
      ? "/sessions?api-version=v1"
      : "/protocols/invocations?api-version=v1&agent_session_id=" +
        encodeURIComponent(session);
    const payload = creating
      ? { version_indicator: { type: "version_ref", agent_version: version } }
      : body;
    const reply = await fetch(agent + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: await bearer(),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(150000),
    });
    const data = await reply.json().catch(() => ({}));
    if (!reply.ok)
      return json(reply.status, {
        detail:
          data.detail ||
          data.error?.message ||
          "Check the project roles and hosted deployment.",
      });
    return json(200, creating ? { session: data.agent_session_id } : data);
  } catch (error) {
    return json(502, {
      detail: error.message || "The local desk could not reach Foundry.",
    });
  }
});
server.on("error", (err) => {
  console.error(err.message);
  process.exitCode = 1;
});
server.listen(5194, "127.0.0.1", () => {
  console.log(
    "Open " +
      address +
      "   ·   collection-assistant v" +
      version +
      "\nKeep this terminal open. Press Ctrl+C when finished.",
  );
  if (!process.argv.includes("--no-open")) {
    const [app, args] =
      process.platform === "win32"
        ? ["rundll32.exe", ["url.dll,FileProtocolHandler", address]]
        : [process.platform === "darwin" ? "open" : "xdg-open", [address]];
    spawn(app, args, { stdio: "ignore", windowsHide: true }).on("error", () =>
      console.log("Open the printed address in your browser."),
    );
  }
});
