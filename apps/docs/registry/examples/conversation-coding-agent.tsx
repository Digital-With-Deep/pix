import { Conversation, ToolCall, AIResponse, CodeEditor, MessageActions, PromptInput } from "@pix-ui/react";

// A coding agent finds why a build is red, shows the change, fixes it, survives a failed tool call and opens a
// pull request. The repository, commits and people are made up.
const agent = "Build agent";

const before = `export function mergeCart(lines: CartLine[]): CartLine[] {
  const bySku = new Map<string, CartLine>();
  for (const line of lines) {
    const prev = bySku.get(line.sku);
    // Bundles share a SKU with their parent item, so this drops one.
    bySku.set(line.sku, prev ? { ...prev, qty: prev.qty + line.qty } : line);
  }
  return [...bySku.values()];
}`;

const after = `export function mergeCart(lines: CartLine[]): CartLine[] {
  const byKey = new Map<string, CartLine>();
  for (const line of lines) {
    const key = line.bundleId ? \`\${line.sku}:\${line.bundleId}\` : line.sku;
    const prev = byKey.get(key);
    byKey.set(key, prev ? { ...prev, qty: prev.qty + line.qty } : line);
  }
  return [...byKey.values()];
}`;

export default function Example() {
  return (
    <Conversation
      height={640}
      label="Red build investigation"
      footer={<PromptInput placeholder="Ask the build agent" onSubmit={() => {}} />}
      messages={[
        { id: "1", role: "user", author: "Sam", time: "08:41",
          content: "The checkout build has been red since this morning. What broke?" },
        { id: "2", role: "assistant", author: agent, time: "08:41",
          content: <ToolCall name="ci.get_failed_run" status="done" duration="520 ms" input={{ pipeline: "checkout-web", branch: "main" }}
            output={{ run: 18342, failed: "test/cart.spec.ts", assertion: "expected 3 lines, received 2", firstBadCommit: "a41f9c2" }} /> },
        { id: "3", role: "assistant", author: agent, time: "08:42",
          content: (
            <AIResponse
              duration="6.8s"
              tokens="2,912 tokens"
              thinking={[
                { kind: "tool", label: "git.log", detail: "range=7d0e1b4..a41f9c2", duration: "90ms" },
                { kind: "read", system: "GitHub", label: "Read the diff of a41f9c2, 3 files changed" },
                { kind: "thought", label: "The new mergeCart keys lines by SKU only" },
                { kind: "thought", label: "A bundle line shares its parent's SKU, so the two lines collapse into one" },
              ]}
              text={"Commit `a41f9c2` changed how the cart merges duplicate lines. It now keys by `sku` alone, and a bundle shares its SKU with the item it belongs to, so a cart with a bundle loses a line. Only the bundle test catches it, which is why the rest of the suite passes."}
              citations={[{ label: "a41f9c2", note: "Merge duplicate cart lines by SKU" }, { label: "Run 18342", note: "test/cart.spec.ts failed" }]}
              showActions={false}
            />
          ) },
        { id: "4", role: "user", author: "Sam", time: "08:44", content: "Show me the line." },
        { id: "5", role: "assistant", author: agent, time: "08:44",
          content: <CodeEditor readOnly language="ts" title="src/cart/merge.ts" value={before} highlightLines={[4, 5, 6]} /> },
        { id: "6", role: "assistant", author: agent, time: "08:44",
          content: "Lines 4 to 6 look up the previous line by `sku`. Keying by SKU plus `bundleId` keeps bundles apart and still merges true duplicates." },
        { id: "7", role: "user", author: "Sam", time: "08:46", content: "Makes sense. Fix it, add a test, and open a PR." },
        { id: "8", role: "assistant", author: agent, time: "08:47",
          content: <CodeEditor readOnly language="ts" title="src/cart/merge.ts (fixed)" value={after} highlightLines={[2, 4, 5]} /> },
        { id: "9", role: "assistant", author: agent, time: "08:48",
          content: <ToolCall name="run_tests" status="done" duration="41 s" input={{ suite: "checkout-web", changed: ["src/cart/merge.ts", "test/cart.spec.ts"] }}
            output={{ passed: 215, failed: 0, added: ["keeps a bundle separate from its parent item"] }} /> },
        { id: "10", role: "assistant", author: agent, time: "08:48",
          content: <ToolCall name="github.create_pull_request" status="failed" duration="1.2 s" input={{ head: "fix/cart-bundle-merge", base: "main" }}
            error="Branch protection on main requires signed commits." /> },
        { id: "11", role: "assistant", author: agent, time: "08:49",
          content: <ToolCall name="github.create_pull_request" status="done" duration="1.6 s" input={{ head: "fix/cart-bundle-merge", base: "main", signed: true }}
            output={{ number: 418, title: "Keep bundles apart when merging cart lines", checks: "running" }} /> },
        { id: "12", role: "assistant", author: agent, time: "08:49",
          content: "Pull request **#418** is open with the fix and a new bundle test. The first push was refused because `main` needs signed commits, so I re-signed and pushed again. Checks are running now.",
          actions: <MessageActions text="Opened PR #418: Keep bundles apart when merging cart lines." onRegenerate={() => {}} onFeedback={() => {}} /> },
        { id: "13", role: "user", author: "Sam", time: "08:52", content: "Thanks, I'll review it after standup." },
      ]}
    />
  );
}
