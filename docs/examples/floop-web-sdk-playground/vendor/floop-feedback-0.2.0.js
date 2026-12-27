/** Create a feedback client for an existing Floop version. The host owns the UI. */
export function createFeedbackClient({ serverUrl, projectId, versionId, feedbackKey }) {
  const endpoint = new URL(
    `/api/v1/feedback/${encodeURIComponent(projectId)}/${encodeURIComponent(versionId)}`,
    serverUrl,
  );
  return {
    async submitFeedback({ feedbackId = crypto.randomUUID(), body, context = {}, selection,
      anchor = selection ?? null, exception = context.floopError ?? null, attachments = [] }) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${feedbackKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "sdk:" + feedbackId, type: exception ? "error" : "feedback",
          body, anchor, exception, attachments,
          context: exception ? {floopError: exception} : context,
          feedbackId, selection: anchor ?? undefined,
        }),
      });
      if (!response.ok) throw new Error(`Feedback submission failed (${response.status})`);
      return response.json();
    },
  };
}

/** Return a stable selector and relative bounding rectangle when possible. */
export function describeElement(element) {
  const segments = [];
  let node = element;
  while (node) {
    if (node.id) {
      segments.unshift("#" + CSS.escape(node.id));
      break;
    }
    const tag = node.localName;
    const siblings = node.parentElement ? Array.from(node.parentElement.children).filter(item => item.localName === tag) : [node];
    segments.unshift(siblings.length > 1 ? `${tag}:nth-of-type(${siblings.indexOf(node) + 1})` : tag);
    node = node.parentElement;
  }
  const rect = element.getBoundingClientRect();
  return {
    selector: segments.join(" > "),
    rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    viewport: { width: window.innerWidth, height: window.innerHeight },
    page: window.location.origin + window.location.pathname,
  };
}

/** Enter element selection and return a cancel callback; the host renders any feedback form. */
export function selectElement(onSelect, { onHover = () => {}, onCancel = () => {} } = {}) {
  const hover = event => onHover(describeElement(event.target));
  const cancel = () => {
    cleanup();
    onCancel();
  };
  const keydown = event => { if (event.key === "Escape") cancel(); };
  const click = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    cleanup();
    onSelect(describeElement(event.target));
  };
  function cleanup() {
    document.removeEventListener("pointermove", hover, true);
    document.removeEventListener("click", click, true);
    document.removeEventListener("keydown", keydown, true);
  }
  document.addEventListener("pointermove", hover, true);
  document.addEventListener("click", click, true);
  document.addEventListener("keydown", keydown, true);
  return cancel;
}

/** Capture a drag rectangle in viewport coordinates, without supplying any UI. */
export function selectRegion(onSelect, { onHover = () => {}, onCancel = () => {} } = {}) {
  let start;
  const rectangle = event => ({
    x: Math.min(start.x, event.clientX),
    y: Math.min(start.y, event.clientY),
    width: Math.abs(event.clientX - start.x),
    height: Math.abs(event.clientY - start.y),
  });
  const pointerdown = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    start = {x:event.clientX, y:event.clientY};
  };
  const pointermove = event => { if (start) onHover(rectangle(event)); };
  const pointerup = event => {
    if (!start) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    cleanup();
    onSelect({
      element: "region",
      rect: rectangle(event),
      viewport: {width:window.innerWidth, height:window.innerHeight},
      page: window.location.origin + window.location.pathname,
    });
  };
  const cancel = () => { cleanup(); onCancel(); };
  const keydown = event => { if (event.key === "Escape") cancel(); };
  function cleanup() {
    document.removeEventListener("pointerdown", pointerdown, true);
    document.removeEventListener("pointermove", pointermove, true);
    document.removeEventListener("pointerup", pointerup, true);
    document.removeEventListener("keydown", keydown, true);
  }
  document.addEventListener("pointerdown", pointerdown, true);
  document.addEventListener("pointermove", pointermove, true);
  document.addEventListener("pointerup", pointerup, true);
  document.addEventListener("keydown", keydown, true);
  return cancel;
}

/** Opt-in test reporting. The host chooses a safe canvas, never the entire DOM. */
export function installErrorCollection(client, { allowed, safeCanvas, target = window }) {
  const recent = new Map();
  let active = true;
  let sending = false;
  async function record(error, source = "caught") {
    if (!active || sending) return;
    sending = true;
    try {
      if (!allowed()) return;
      const name = error?.name;
      const type = ["TypeError", "RangeError", "SyntaxError", "TimeoutError", "NetworkError"].includes(name)
        ? name : "Exception";
      const frames = String(error?.stack ?? "").split("\n")
        .filter(line => /^\s*at |@/.test(line))
        .flatMap(line => line.match(/[a-zA-Z0-9_.-]{1,90}\.js:\d{1,8}:\d{1,8}(?=\)?$)/) ?? [])
        .slice(0, 24);
      const signature = type + ":" + frames[0];
      const now = Date.now();
      for (const [key, time] of recent) if (now - time >= 60000) recent.delete(key);
      if (recent.has(signature) || recent.size >= 5) return;
      recent.set(signature, now);
      const attachments = [];
      try {
        const canvas = safeCanvas?.();
        if (canvas && canvas.width * canvas.height <= 2000000) {
          const data = canvas.toDataURL("image/png").split(",")[1];
          if (data && data.length <= 2666668) attachments.push({id:"screenshot",contentType:"image/png",data});
        }
      } catch {
        // A tainted canvas must not prevent a stack-only report.
      }
      if (!allowed()) return;
      return await client.submitFeedback({
        body: "Web: " + type, context: {floopError:{platform:"web", source, type, frames}}, attachments,
      });
    } catch {
      // Reporting must not cause another unhandled rejection.
    } finally {
      sending = false;
    }
  }
  const onError = event => record(event.error, "error");
  const onRejection = event => record(event.reason, "rejection");
  target.addEventListener("error", onError);
  target.addEventListener("unhandledrejection", onRejection);
  return {record, uninstall() {
    active = false;
    target.removeEventListener("error", onError);
    target.removeEventListener("unhandledrejection", onRejection);
  }};
}
