// The ActionForm mapping: what a press writes to the data model and what goes back to the agent.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToString } from "react-dom/server";
import { ActionForm } from "@pix-ui/react";
import { A2UISurface, PIX_CATALOG_ID, createA2UIProcessor, renderA2UISurface } from "../src/index.js";

const at = (path) => ({ "@path": path });
const draft = (extra = {}, data = {}) => [{ version: "1.0", createSurface: { surfaceId: "note", catalogId: PIX_CATALOG_ID,
  dataModel: { draft: { to: ["priya@northlight.example"], body: "Hello" }, status: "ready", ...data },
  components: [{ id: "root", component: "ActionForm", kind: "email", title: "Note to Priya", status: at("/status"), message: at("/message"),
    fields: [{ name: "to", label: "To", type: "emails", value: at("/draft/to"), required: true }, { name: "body", label: "Message", type: "textarea", value: at("/draft/body") }],
    submitAction: { event: { name: "email.send", context: { draftId: "D-1" } } }, dismissAction: { event: { name: "email.drop" } }, undoAction: { event: { name: "email.undo" } }, ...extra }] } }];

function setup(messages) {
  const errors = [], actions = [];
  const processor = createA2UIProcessor({ catalogIds: [PIX_CATALOG_ID], onError: (m) => errors.push(m) });
  processor.process(messages);
  const form = () => {
    let found;
    const walk = (n) => { if (Array.isArray(n)) n.forEach(walk); else if (n && n.props) { if (n.type === ActionForm) found = n.props; walk(n.props.children); } };
    walk(renderA2UISurface({ surface: processor.getSurface("note"), processor, onAction: (m) => actions.push(m.action) }));
    return found;
  };
  return { processor, errors, actions, form, data: () => processor.getSurface("note").dataModel };
}

test("a press sends the values and the edits, and the bound status goes to working", () => {
  const { actions, form, data, errors } = setup(draft());
  assert.deepEqual(form().fields.map((f) => f.value), [["priya@northlight.example"], "Hello"]);
  form().onSubmit({ to: ["priya@northlight.example"], body: "Hi" }, { edited: true, edits: { body: { from: "Hello", to: "Hi" } }, original: {} });
  assert.equal(actions[0].name, "email.send");
  assert.deepEqual(actions[0].context, { draftId: "D-1", values: { to: ["priya@northlight.example"], body: "Hi" }, edits: { body: "Hi" } });
  assert.equal(data().status, "working");
  assert.equal(data().draft.body, "Hello"); // the agent's draft stays as it was
  assert.equal(form().status, "working");
  assert.deepEqual(errors, []);
});

test("the agent reports the outcome, and undo and dismiss go back to it", () => {
  const { processor, actions, form, data } = setup(draft());
  processor.process([{ version: "1.0", updateDataModel: { surfaceId: "note", path: "/status", value: "done" } }, { version: "1.0", updateDataModel: { surfaceId: "note", path: "/message", value: "To Priya" } }]);
  assert.equal(form().status, "done");
  assert.equal(form().message, "To Priya");
  form().onUndo({ body: "Hello" });
  assert.equal(data().status, "working");
  form().onDismiss();
  assert.equal(data().status, "dismissed");
  assert.deepEqual(actions.map((a) => a.name), ["email.undo", "email.drop"]);
});

test("without a bound status the form does not claim the action happened", () => {
  const { form } = setup(draft({ status: undefined, dismissAction: undefined }));
  assert.equal(form().status, undefined);
  assert.equal(form().labels.done, "Handed to the agent");
  assert.equal(form().onDismiss, undefined);
});

test("an event draws the day and names a clash", () => {
  const html = renderToString(React.createElement(A2UISurface, { messages: draft({ kind: "event", busy: [{ date: "2027-01-06", title: "Design review", start: "13:30", end: "14:30" }],
    fields: [{ name: "date", label: "Day", type: "date", value: "2027-01-06" }, { name: "start", label: "Starts", type: "time", value: "14:00" }, { name: "end", label: "Ends", type: "time", value: "15:00" }] }) }));
  assert.match(html, /Overlaps Design review/);
  assert.match(html, /Wed, Jan 6/);
  assert.match(html, /2:00–3:00.PM/);
});
