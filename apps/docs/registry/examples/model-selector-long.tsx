import * as React from "react";
import { ModelSelector } from "@pix-ui/react";

const G = { text: "G", color: "var(--blue-700, #1d4ed8)" };
const A = { text: "A", color: "var(--orange-700, #c2410c)" };
const O = "O";
const M = { text: "M", color: "var(--indigo-700, #4338ca)" };
const MI = { text: "Mi", color: "var(--amber-700, #b45309)" };
const D = { text: "D", color: "var(--sky-700, #0369a1)" };
const Q = { text: "Q", color: "var(--violet-700, #6d28d9)" };

const models = [
  { id: "gemini-3-pro", name: "Gemini 3 Pro", group: "Google", tile: G, description: "Most capable Gemini for long, multi-step reasoning and agent work.", tags: ["Reasoning", "Vision"], detail: "gemini-3-pro" },
  { id: "gemini-3-flash", name: "Gemini 3 Flash", group: "Google", tile: G, badge: "Default", description: "Fast and capable. A good first choice for chat, edits and reviews.", tags: ["Recommended", "Balanced"], detail: "gemini-3-flash" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", group: "Google", tile: G, description: "Deep reasoning over long documents and codebases.", tags: ["Long context"], detail: "gemini-2.5-pro" },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", group: "Google", tile: G, description: "Lower latency for everyday tasks.", tags: ["Fast"], detail: "gemini-2.5-flash" },
  { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite", group: "Google", tile: G, description: "Lowest latency for quick tweaks and rapid prototyping.", tags: ["Fastest", "Lightweight"], detail: "gemini-2.5-flash-lite" },
  { id: "gemma-3-27b", name: "Gemma 3 27B", group: "Google", tile: G, description: "Open weights you can run in your own tenant.", tags: ["Open weights"], detail: "gemma-3-27b" },
  { id: "claude-opus-4-1", name: "Claude Opus 4.1", group: "Anthropic", tile: A, description: "For the hardest analysis, planning and writing.", tags: ["Reasoning"], detail: "claude-opus-4-1" },
  { id: "claude-sonnet-4-5", name: "Claude Sonnet 4.5", group: "Anthropic", tile: A, description: "Strong at coding and agents, with long context.", tags: ["Coding", "Agents"], detail: "claude-sonnet-4-5" },
  { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", group: "Anthropic", tile: A, description: "Quick and inexpensive for high-volume tasks.", tags: ["Fast"], detail: "claude-haiku-4-5" },
  { id: "gpt-5", name: "GPT-5", group: "OpenAI", tile: O, description: "General-purpose flagship for reasoning and tools.", tags: ["Reasoning", "Vision"], detail: "gpt-5" },
  { id: "gpt-5-mini", name: "GPT-5 mini", group: "OpenAI", tile: O, description: "A smaller, faster GPT-5 for well-defined tasks.", tags: ["Balanced"], detail: "gpt-5-mini" },
  { id: "gpt-5-nano", name: "GPT-5 nano", group: "OpenAI", tile: O, description: "Cheapest and quickest for classification and routing.", tags: ["Fastest"], detail: "gpt-5-nano" },
  { id: "gpt-4.1", name: "GPT-4.1", group: "OpenAI", tile: O, description: "Reliable instruction following with long context.", tags: ["Long context"], detail: "gpt-4.1" },
  { id: "o3", name: "o3", group: "OpenAI", tile: O, description: "Thinks longer before answering on hard problems.", tags: ["Reasoning"], detail: "o3" },
  { id: "o4-mini", name: "o4-mini", group: "OpenAI", tile: O, description: "Fast reasoning for maths, code and data.", tags: ["Reasoning", "Fast"], detail: "o4-mini" },
  { id: "llama-4-maverick", name: "Llama 4 Maverick", group: "Meta", tile: M, description: "Open-weights multimodal model for chat and vision.", tags: ["Open weights", "Vision"], detail: "llama-4-maverick" },
  { id: "llama-4-scout", name: "Llama 4 Scout", group: "Meta", tile: M, description: "Efficient open model with a very long context.", tags: ["Open weights", "Long context"], detail: "llama-4-scout" },
  { id: "llama-3.3-70b", name: "Llama 3.3 70B", group: "Meta", tile: M, description: "Proven open model for general text tasks.", tags: ["Open weights"], detail: "llama-3.3-70b" },
  { id: "mistral-large", name: "Mistral Large", group: "Mistral", tile: MI, description: "Top Mistral model for reasoning and multilingual work.", tags: ["Multilingual"], detail: "mistral-large" },
  { id: "mistral-medium", name: "Mistral Medium", group: "Mistral", tile: MI, description: "Balanced cost and quality for enterprise use.", tags: ["Balanced"], detail: "mistral-medium" },
  { id: "codestral", name: "Codestral", group: "Mistral", tile: MI, description: "Built for code completion and generation.", tags: ["Coding"], detail: "codestral" },
  { id: "ministral-8b", name: "Ministral 8B", group: "Mistral", tile: MI, description: "Small and fast, suited to on-device and edge use.", tags: ["Lightweight"], detail: "ministral-8b" },
  { id: "deepseek-v3", name: "DeepSeek V3", group: "DeepSeek", tile: D, description: "Strong general model at a low price.", tags: ["Open weights"], detail: "deepseek-v3" },
  { id: "deepseek-r1", name: "DeepSeek R1", group: "DeepSeek", tile: D, description: "Shows its reasoning step by step.", tags: ["Reasoning", "Open weights"], detail: "deepseek-r1" },
  { id: "qwen3-235b", name: "Qwen3 235B", group: "Qwen", tile: Q, description: "Large open model with a thinking mode.", tags: ["Open weights", "Reasoning"], detail: "qwen3-235b" },
  { id: "qwen3-coder", name: "Qwen3 Coder", group: "Qwen", tile: Q, description: "Agentic coding across large repositories.", tags: ["Coding", "Agents"], detail: "qwen3-coder" },
  { id: "tenant-private", name: "Tenant model", group: "Private", tile: "T", badge: "Private", description: "Runs inside your tenant. Prompts never leave it.", tags: ["Private"], detail: "tenant-private", keywords: ["self-hosted", "on-prem"] },
  { id: "tenant-finetune", name: "Tenant fine-tune", group: "Private", tile: "T", description: "Your fine-tuned model for invoice questions.", detail: "tenant-ft-0412", disabled: true, disabledReason: "Training, ready in about an hour" },
];

export default function Example() {
  const [model, setModel] = React.useState("gemini-3-flash");
  return (
    <div style={{ width: 300, maxWidth: "100%" }}>
      <ModelSelector
        models={models}
        value={model}
        onChange={setModel}
        recent={["gemini-3-flash", "claude-sonnet-4-5"]}
        placement="bottom"
        footer="Admins add models in Settings"
      />
    </div>
  );
}
