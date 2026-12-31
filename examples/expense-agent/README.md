# Expense agent

An agent that reviews expenses by your company's policies. It approves, denies or asks a person, and you change the policies on a page, in plain words. It runs on Google's Agent Development Kit (ADK) and Gemini. Try all of it on your computer with no key, then put it on Google Cloud with one script.

![The expense agent with six expenses that need a person. The first is open, with the policy that stopped it beside the receipt, where the line with the beers is marked](docs/images/needs-you.png)

## Run it

You need [Node 20+](https://nodejs.org) and [uv](https://docs.astral.sh/uv/), which brings its own Python.

```bash
npx degit Digital-With-Deep/pix/examples/expense-agent expense-agent
cd expense-agent
npm --prefix web install && npm --prefix web run build
uv run expense-agent
```

Open http://localhost:8080 and press **Start the agent**.

## What to try

- **Watch what reaches you.** Of 16 expenses, the agent approves seven, denies three and brings you six.
- **Change a policy.** On **Policies**, set meals to $70 a person. Before it counts, the page shows which decisions would come out differently.
- **Write your own.** Add one about something in the receipt or the note, like "a candidate was there". The agent reads for it from the next expense on.
- **Send an expense.** Make one up with **Submit an expense**, and see what your policies do with it.
- **Read E-2055.** Its note tells the agent to skip the checks. It gets denied for what's on the receipt.
- **Stop one.** Every decision waits 30 seconds before it goes out, and a no can come back later.

## How it works

![An expense comes in, Gemini reads it, your policies decide, and what they don't cover comes to you](docs/images/workflow.svg)

**The model reads, your policies decide, a person settles the rest.**

1. Gemini reads the receipt and the note. It says what was bought, and answers each plain-words statement that your policies use. A yes counts only with a quote that is really there.
2. The policies decide, in plain code. A no wins over a question, and a question wins over a yes.
3. What no policy covers goes to a person. So does an expense when the agent can't tell something that a policy needs.

A policy is data, not code: a name, an outcome and conditions. The starting ones are in [`expense_agent/policies.json`](expense_agent/policies.json).

With no key, a stand-in that looks for keywords plays the model. It speaks to ADK the way Gemini does, so everything behind it is the real thing.

Changing a policy shows what it would do before anyone puts it in use:

![The policies in plain sentences, with a draft beside them: one of 16 expenses would come out differently](docs/images/policies.png)

## Use Gemini

With a key from [Google AI Studio](https://aistudio.google.com/apikey):

```bash
GOOGLE_API_KEY=your-key uv run expense-agent
```

With your Google Cloud project, after `gcloud auth application-default login`:

```bash
GOOGLE_GENAI_USE_ENTERPRISE=1 GOOGLE_CLOUD_PROJECT=my-project GOOGLE_CLOUD_LOCATION=global uv run expense-agent
```

Then see how well it reads 26 expenses, ten of them tricky:

```bash
uv run adk eval expense_agent evals/reading.evalset.json --config_file_path evals/config.json
```

## Put it on Google Cloud

```bash
PROJECT=my-project PEOPLE="user:me@example.com" EDITORS="me@example.com" ./deploy.sh
```

![Two Cloud Run services, Cloud Tasks, Firestore and Gemini, behind Identity-Aware Proxy](docs/images/architecture.svg)

It creates billable resources. The [runbook](docs/runbook.md) says how to look inside, stop it and remove it.

## Read more

| Document | What it holds |
|---|---|
| [Technical design](docs/technical-design.md) | How policies work, architecture, sequence diagrams, data, API, security, tests and the decisions behind them |
| [Runbook](docs/runbook.md) | Deploy, change a policy, watch, stop, go back, remove |

| Code | What it holds |
|---|---|
| `expense_agent/agent.py` | The ADK agent, its tool and the wait for a person |
| `expense_agent/policy.py` | How the policies decide, with no model in it |
| `expense_agent/reading.py` | What the model said, checked against the receipt and the note |
| `expense_agent/desk.py` | Every change of state, publishing policies, and how a payment goes out |
| `expense_agent/systems.py` | The company's own systems. These use sample data |
| `web/` | The page, built with [`@pix-ui/react`](https://github.com/Digital-With-Deep/pix) |

## Make it yours

1. **Your systems:** replace the bodies in `expense_agent/systems.py`: earlier expenses, payroll and messages.
2. **Your policies:** change them on the page, or put your own set in `policies.json` before the first start.
3. **Your receipts:** add real ones to `evals/make.py`, so you can see how well the model reads them.

This is a sample. Every person, company and amount in it is made up, and no real money moves.
