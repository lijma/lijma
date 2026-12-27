import { selectElement, selectRegion, installErrorCollection } from './vendor/floop-feedback-0.2.0.js';

// Deliberately do not use createFeedbackClient. All records enter this local adapter only.
const $ = id => document.getElementById(id);
const card = $('fictional-card');
const outline = $('selection-outline');
const reports = [];
let selected = null;
let mode = null;
let cancelSelection = null;
let nextId = 1;
const fakePage = 'fictional-booking-example';
const clip = rect => ({ x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) });

function redrawReports() {
  $('json-preview').textContent = JSON.stringify(reports, null, 2);
  $('count').textContent = `${reports.length} ${reports.length === 1 ? 'report' : 'reports'}`;
}
function showOutline(rect) {
  if (!rect || rect.width <= 0 || rect.height <= 0) return hideOutline();
  Object.assign(outline.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  outline.hidden = false;
}
function hideOutline() { outline.hidden = true; }
function availableAnchor(raw) {
  if (!raw?.rect) return false;
  if (raw.selector) {
    try { const el = document.querySelector(raw.selector); return el === card || card.contains(el); } catch { return false; }
  }
  const c = card.getBoundingClientRect(), r = raw.rect;
  return r.width >= 8 && r.height >= 8 && r.x >= c.left - 1 && r.y >= c.top - 1 && r.x + r.width <= c.right + 1 && r.y + r.height <= c.bottom + 1;
}
function cleanedAnchor(raw) {
  const anchor = { page: fakePage, rect: clip(raw.rect), viewport: { width: raw.viewport.width, height: raw.viewport.height } };
  if (raw.selector) anchor.selector = raw.selector;
  else anchor.element = 'region';
  return anchor;
}
function updateSave() {
  $('save-btn').disabled = mode !== null || !selected || !$('example-note').value;
}
function finishSelection(message) {
  cancelSelection = null;
  mode = null;
  document.body.classList.remove('selecting');
  $('element-btn').disabled = false;
  $('region-btn').disabled = false;
  $('cancel-btn').hidden = true;
  $('selection-status').textContent = message;
  hideOutline();
  updateSave();
}
function beginSelection(kind) {
  if (cancelSelection) cancelSelection();
  selected = null;
  mode = kind;
  document.body.classList.add('selecting');
  $('element-btn').disabled = true;
  $('region-btn').disabled = true;
  $('cancel-btn').hidden = false;
  $('selection-status').textContent = kind === 'element' ? 'Selection active. Click or tap an element inside the fictional card. Use Cancel or Esc to stop.' : 'Selection active. Drag within the fictional card. Use Cancel or Esc to stop.';
  updateSave();
  const accept = raw => {
    if (!availableAnchor(raw)) return finishSelection('Nothing captured. Select a meaningful area entirely within the fictional booking card.');
    selected = cleanedAnchor(raw);
    finishSelection(raw.selector ? `Selected ${raw.selector}. Choose an example message below.` : 'Region selected. Choose an example message below.');
  };
  const hover = value => {
    if (kind === 'element') {
      if (availableAnchor(value)) showOutline(value.rect); else hideOutline();
    } else {
      if (availableAnchor({ rect: value })) showOutline(value); else hideOutline();
    }
  };
  const options = { onHover: hover, onCancel: () => finishSelection('Selection cancelled. Choose a tool to start again.') };
  cancelSelection = (kind === 'element' ? selectElement : selectRegion)(accept, options);
}

// Normal selection and error collection both terminate in an in-memory adapter.
// This object contains no account, token, endpoint, fetch, storage, timer, or telemetry.
const localAdapter = {
  async submitFeedback(input) {
    const error = input.context?.floopError;
    if (error) {
      const record = {
        id: `local:${nextId++}`, type: 'error', body: 'Synthetic local test: ' + error.type,
        exception: { platform: error.platform, source: error.source, type: error.type, frames: [...error.frames] },
        attachments: [], mode: 'local-preview-only', fictional: true,
      };
      reports.push(record);
      redrawReports();
      return { feedbackId: record.id };
    }
    const record = { id: `local:${nextId++}`, type: 'feedback', body: input.body, anchor: input.anchor, mode: 'local-preview-only', fictional: true };
    reports.push(record);
    redrawReports();
    return { feedbackId: record.id };
  },
};
// Capture cancellation before the SDK registers its document pointer listeners.
for (const eventName of ['pointerdown', 'click']) {
  document.addEventListener(eventName, event => {
    if (mode && event.target === $('cancel-btn')) {
      event.preventDefault(); event.stopImmediatePropagation(); cancelSelection?.();
    }
  }, true);
}
$('element-btn').addEventListener('click', () => beginSelection('element'));
$('region-btn').addEventListener('click', () => beginSelection('region'));
$('example-note').addEventListener('change', updateSave);
$('booking-button').addEventListener('click', () => { $('booking-result').textContent = 'Practice only: this action does not make a booking.'; });
$('save-btn').addEventListener('click', async () => {
  if (!selected || !$('example-note').value || mode) return;
  await localAdapter.submitFeedback({ body: $('example-note').value, anchor: selected });
  selected = null;
  $('example-note').value = '';
  updateSave();
  $('selection-status').textContent = 'Saved in this tab only. Inspect the JSON preview, then try another selection.';
});
$('clear-btn').addEventListener('click', () => {
  reports.splice(0); nextId = 1; selected = null; $('example-note').value = ''; $('consent').checked = false; $('error-btn').disabled = true; $('error-status').textContent = 'Consent is off by default.'; redrawReports(); updateSave(); $('selection-status').textContent = 'Local records cleared. Choose a selection tool to start again.';
});
$('consent').addEventListener('change', () => {
  $('error-btn').disabled = !$('consent').checked;
  $('error-status').textContent = $('consent').checked ? 'Only the synthetic error will be generated. No live error listeners or screenshots.' : 'Consent is off by default.';
});
$('error-btn').addEventListener('click', async () => {
  if (!$('consent').checked) return;
  $('error-btn').disabled = true;
  // Use an isolated EventTarget: no error/unhandledrejection listener is installed on window.
  const collector = installErrorCollection(localAdapter, { target: new EventTarget(), allowed: () => $('consent').checked });
  const synthetic = new Error('fictional timeout');
  synthetic.name = 'TimeoutError';
  synthetic.stack = 'TimeoutError: fictional timeout\n    at syntheticBooking (booking-demo.js:42:8)';
  try { await collector.record(synthetic, 'caught'); $('error-status').textContent = 'Synthetic report saved locally via the SDK. No live exception or screenshot was captured.'; }
  finally { collector.uninstall(); $('consent').checked = false; $('error-btn').disabled = true; }
});
window.addEventListener('scroll', hideOutline, { passive: true });
window.addEventListener('resize', hideOutline);
// Firefox may restore form state after a reload; start every page view unconsented.
$('consent').checked = false; $('example-note').value = ''; redrawReports(); updateSave();
