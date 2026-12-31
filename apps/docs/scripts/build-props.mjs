#!/usr/bin/env node
// Parses each component's hand-written .d.ts into prop rows using the
// TypeScript compiler API (ts.createSourceFile, ts.forEachChild, …).
import ts from "typescript";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const componentsDir = join(here, "..", "..", "..", "packages", "react", "src", "components");
const outDir = join(here, "..", "registry", "__generated__");

// Each entry is a prop-table key. A bare string uses `<Name>/<Name>.d.ts` and
// `<Name>Props`; an object spells out the file/interface for the dirs that
// export more than one component (Avatar, CodeEditor, Layout).
export const COMPONENTS = [
  // Curated set
  "Button", "Badge", "Callout", "Alert", "Tabs", "Select", "DataTable", "MetricCard", "AIResponse", "PromptInput",
  // Agent interfaces
  "ApprovalCard", "ActionForm", "ToolCall", "Conversation", "Markdown", "MessageActions",
  // AI, trace and evaluation
  "ThinkingTrace", "ExecutionTrace", "InferenceChain", "FingerprintDiff", "InvariantPanel", "CoverageMatrix", "StageFlow", "TaxonomyTree",
  // Trust loop: plans, sources, confidence, and what agents did
  "PlanView", "ExecutionSteps", "InlineCitation", "SourcePanel", "ConfidenceBadge", "ActionHistory", "AutonomySetting",
  // Data and charts
  "BarChart", "RateBars", "UsageMeter", "AuditLog",
  // Inputs
  "MultiSelect", "ModelSelector", "GlobalSearch", "WorkspaceSwitcher", "RadioGroup", "Slider", "DateField", "Switch", "SearchField", "SavedSearch", "FormActions", "ProviderConfig", "Menu", "Sidebar", "SecondaryNav", "NavRail", "Tree",
  // Feedback, content and onboarding
  "EmptyState", "Skeleton", "Disclosure", "LicenseBanner", "GettingStarted", "NextSteps", "PlanCard", "Stepper", "Page", "Breadcrumb",
  // Basics pack
  "Card", "Checkbox", "Dialog", "Popover", "TextField", "Textarea", "Tooltip", "Toast",
  // Core parts
  "BadgeGroup", "ButtonGroup", "ContextMenu", "FeaturedIcon", "IconButton", "Illustration", "MarkdownEditor", "PaymentCard", "Progress", "QRCode", "Rating", "SocialButton", "TagsInput", "VerificationCodeInput", "VideoPlayer",
  // Application UI
  "ActivityFeed", "ActivityGauge", "Calendar", "Carousel", "ColorPicker", "DatePicker", "DaySchedule", "Divider", "Drawer", "FileUpload", "GradientPicker", "HeaderNav", "ImagePicker", "InlineCTA", "LineChart", "Pagination", "PieChart", "RadarChart", "SectionHeader", "Spinner", "Walkthrough",
  // Money and records
  "Amount", "AmountField", "MaskedValue", "DescriptionList", "FilterBar", "BulkActionBar", "AllocationBar", "SankeyChart", "TimeBrush", "StatementTable", "SortableList", "InvoicePreview", "MilestoneTrack",
  // Multi-export directories
  { name: "DescriptionListItem", file: "DescriptionList/DescriptionList.d.ts", iface: "DescriptionListItem" },
  { name: "FilterBarFilter", file: "FilterBar/FilterBar.d.ts", iface: "FilterBarFilter" },
  { name: "BulkAction", file: "BulkActionBar/BulkActionBar.d.ts", iface: "BulkAction" },
  { name: "SankeyNode", file: "SankeyChart/SankeyChart.d.ts", iface: "SankeyNode" },
  { name: "SankeyLink", file: "SankeyChart/SankeyChart.d.ts", iface: "SankeyLink" },
  { name: "StatementRow", file: "StatementTable/StatementTable.d.ts", iface: "StatementRow" },
  { name: "InvoiceItem", file: "InvoicePreview/InvoicePreview.d.ts", iface: "InvoiceItem" },
  { name: "InvoiceParty", file: "InvoicePreview/InvoicePreview.d.ts", iface: "InvoiceParty" },
  { name: "Milestone", file: "MilestoneTrack/MilestoneTrack.d.ts", iface: "Milestone" },
  { name: "WalkthroughStep", file: "Walkthrough/Walkthrough.d.ts", iface: "WalkthroughStep" },
  { name: "ActionField", file: "ActionForm/ActionForm.d.ts", iface: "ActionField" },
  { name: "CopyButton", file: "IconButton/IconButton.d.ts", iface: "CopyButtonProps" },
  { name: "CloseButton", file: "IconButton/IconButton.d.ts", iface: "CloseButtonProps" },
  { name: "Sparkline", file: "LineChart/LineChart.d.ts", iface: "SparklineProps" },
  { name: "Avatar", file: "Avatar/Avatar.d.ts", iface: "AvatarProps" },
  { name: "AvatarGroup", file: "Avatar/Avatar.d.ts", iface: "AvatarGroupProps" },
  { name: "CodeEditor", file: "CodeEditor/CodeEditor.d.ts", iface: "CodeEditorProps" },
  { name: "InlineCode", file: "CodeEditor/CodeEditor.d.ts", iface: "InlineCodeProps" },
  { name: "Grid", file: "Layout/Grid.d.ts", iface: "GridProps" },
  { name: "Stack", file: "Layout/Stack.d.ts", iface: "StackProps" },
  { name: "Split", file: "Layout/Grid.d.ts", iface: "SplitProps" },
  { name: "ToastProvider", file: "Toast/Toast.d.ts", iface: "ToastProviderProps" },
  { name: "ToastOptions", file: "Toast/Toast.d.ts", iface: "ToastOptions" },
];

export function parsePropsFromDts(file, interfaceName) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  let rows = null;
  const visit = (node) => {
    if (ts.isInterfaceDeclaration(node) && node.name.text === interfaceName) {
      rows = node.members.filter(ts.isPropertySignature).map((m) => {
        const name = m.name.getText(source);
        const required = !m.questionToken;
        const type = m.type ? m.type.getText(source) : "unknown";
        const jsdoc = ts.getJSDocCommentsAndTags(m)[0];
        const description = jsdoc && typeof jsdoc.comment === "string" ? jsdoc.comment.trim() : null;
        const defTag = ts.getAllJSDocTags(m, (t) => t.tagName?.getText(source) === "default")[0];
        const def = defTag && typeof defTag.comment === "string" ? defTag.comment.trim() : null;
        return { name, type, required, default: def, description };
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (!rows) throw new Error(`interface ${interfaceName} not found in ${file}`);
  return rows;
}

// Resolves a COMPONENTS entry to { name, file, iface }. Exported so other build
// scripts (the shadcn registry, the @pix-ui/mcp data bundle) use the same list.
export function componentEntry(e) {
  if (typeof e === "string") return { name: e, file: `${e}/${e}.d.ts`, iface: `${e}Props` };
  return e;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = {};
  for (const e of COMPONENTS) {
    const { name, file, iface } = componentEntry(e);
    const dts = join(componentsDir, file);
    if (!existsSync(dts)) throw new Error(`missing .d.ts for ${name}: ${dts}`);
    out[name] = parsePropsFromDts(dts, iface);
  }
  // Prop tables for other packages' components. Kept off COMPONENTS, which also feeds the
  // shadcn registry and the MCP bundle of @pix-ui/react components.
  out.Icon = parsePropsFromDts(join(here, "..", "..", "..", "packages", "icons", "src", "runtime.d.ts"), "IconProps");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "props.json"), JSON.stringify(out, null, 2));
  console.log(`@pix-ui/docs: props → ${Object.keys(out).length} prop tables`);
}
