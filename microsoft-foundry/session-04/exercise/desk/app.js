import { record } from "./speech.js";
const el = (id) => document.getElementById(id);
let session, proposal, stopRecording;
function controls(busy) {
  document.querySelectorAll("button, textarea").forEach((node) => {
    node.disabled = busy;
  });
  if (!session)
    ["send", "message", "talk", "refresh"].forEach((id) => {
      el(id).disabled = true;
    });
  if (proposal)
    ["send", "talk"].forEach((id) => {
      el(id).disabled = true;
    });
}
function status(message = "") {
  el("status").textContent = message;
}
async function post(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.detail || "Could not reach the collection desk.");
  return data;
}
function turn(who, message) {
  const item = document.createElement("div");
  item.className = "turn";
  const name = document.createElement("strong");
  name.textContent = who;
  const content = document.createElement("p");
  content.textContent = message;
  item.append(name, content);
  el("transcript").append(item);
  return item;
}
async function fresh() {
  controls(true);
  status("Opening a fresh hosted session…");
  try {
    const result = await post("/session", {});
    if (!result.session)
      throw new Error(
        "Foundry returned no session ID. Try New conversation again.",
      );
    session = result.session;
    proposal = null;
    el("review").hidden = true;
    el("transcript").replaceChildren();
    el("message").value = "";
    ["order-status", "desk", "changes"].forEach((id) => {
      el(id).textContent = "—";
    });
    status("Ready.");
  } catch (e) {
    status(e.message);
  } finally {
    controls(false);
  }
}
async function invoke(body) {
  controls(true);
  status("Waiting for the hosted agent…");
  try {
    const result = await post("/invoke", { session, ...body });
    if (body.action === "message") {
      turn("You", result.transcript || body.text);
      el("message").value = "";
    }
    if (body.action === "decision") {
      turn("Your decision", body.decision === "approve" ? "Approve" : "Deny");
      proposal = null;
      el("review").hidden = true;
    }
    const item = turn(
      "Collection assistant",
      result.answer || "Read the latest order record.",
    );
    if (result.trace) {
      const details = document.createElement("details");
      const label = document.createElement("summary");
      label.textContent = "View tool call";
      const code = document.createElement("pre");
      code.textContent = JSON.stringify(result.trace, null, 2);
      details.append(label, code);
      item.append(details);
    }
    if (result.order) {
      el("order-status").textContent = result.order.status;
      el("desk").textContent = result.order.desk;
      el("changes").textContent = result.order.changes;
    }
    if (result.proposal) {
      proposal = result.proposal.request_id;
      el("change").textContent =
        "Order " +
        result.proposal.order_id +
        " · " +
        result.order.desk +
        " → " +
        result.proposal.desk;
      el("review").hidden = false;
    }
    if (result.audio) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.src = "data:audio/mpeg;base64," + result.audio;
      item.append(audio);
      await audio.play().catch(() => {});
    }
    status(result.audio_error || "");
  } catch (e) {
    status(e.message);
  } finally {
    controls(false);
  }
}
el("fresh").onclick = fresh;
el("refresh").onclick = () => invoke({ action: "order" });
el("composer").onsubmit = (event) => {
  event.preventDefault();
  if (!proposal && el("message").value.trim())
    invoke({ action: "message", text: el("message").value.trim() });
};
for (const [id, decision] of [
  ["approve", "approve"],
  ["deny", "deny"],
]) {
  el(id).onclick = () => invoke({ action: "decision", id: proposal, decision });
}
el("talk").onclick = async () => {
  if (stopRecording) {
    stopRecording();
    stopRecording = null;
    el("talk").disabled = true;
    return;
  }
  controls(true);
  status("Allow microphone access, then speak.");
  const done = () => {
    stopRecording = null;
    el("talk").textContent = "Talk";
  };
  const failed = (error) => {
    done();
    controls(false);
    status("Microphone: " + error.message + " You can type the same question.");
  };
  try {
    stopRecording = await record(async (recording) => {
      done();
      await invoke({ action: "message", recording });
    }, failed);
    el("talk").textContent = "Finish speaking";
    el("talk").disabled = false;
    status("Listening…");
  } catch (e) {
    failed(e);
  }
};
controls(true);
try {
  const info = await (await fetch("/info")).json();
  el("deployment").textContent =
    info.project + " / collection-assistant · version " + info.version;
  await fresh();
} catch (e) {
  status(e.message);
  controls(false);
}
