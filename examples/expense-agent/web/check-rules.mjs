// Runs the page's own rules on the cases that tests/test_page_rules.py sends, so the two can't drift apart.
import { text } from "node:stream/consumers";
import { build } from "vite";

const given = text(process.stdin);
const made = await build({
  configFile: false, logLevel: "error",
  build: { write: false, minify: false, lib: { entry: { rules: "src/rules.ts", reader: "src/reader.ts", demo: "src/demo.ts" }, formats: ["es"] }, rollupOptions: { output: { inlineDynamicImports: false } } },
});
const files = made[0].output;
// One module at a time as data: addresses, with what each imports put in first.
const urls = {};
const load = (file) => {
  if (!urls[file.fileName]) {
    let code = file.code;
    for (const name of file.imports) code = code.replaceAll(`"./${name}"`, `"${load(files.find((f) => f.fileName === name))}"`);
    urls[file.fileName] = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  }
  return urls[file.fileName];
};
const [rules, reader, demo] = await Promise.all(["rules", "reader", "demo"].map((name) => import(load(files.find((f) => f.name === name && f.isEntry)))));

const { expenses, earlier, sets, known } = JSON.parse(await given);
const start = sets[0];
const readings = expenses.map((e) => reader.read(e, start.statements));
const facts = expenses.map((e, i) => reader.factsOf(e, readings[i], earlier.filter((x) => x.email === e.email)));
process.stdout.write(JSON.stringify({
  readings, facts,
  messages: expenses.map((e, i) => demo.messages(e, rules.decide(start, facts[i]))),
  sets: sets.map((p) => ({
    decisions: known.map((f) => rules.decide(p, f)), warnings: rules.warnings(p), changes: rules.changes(start, p),
    words: p.rules.map((r) => r.when.map((c) => rules.words(p, c))),
  })),
}));
