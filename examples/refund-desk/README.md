# Refund desk

An agent works through a store's refund requests on Google's Agent Development Kit (ADK) and Gemini. It settles the clear ones and brings a person the few it shouldn't decide alone. Try all of it on your computer with no key, then put it on Google Cloud with one script.

![The refund desk with three requests waiting for a person, each with what the customer says beside what the records say](docs/images/needs-you.png)

## Run it

You need [Node 20+](https://nodejs.org) and [uv](https://docs.astral.sh/uv/), which brings its own Python.

```bash
npx degit Digital-With-Deep/pix/examples/refund-desk refund-desk
cd refund-desk
npm --prefix web install && npm --prefix web run build
uv run refund-desk
```

Open http://localhost:8080 and press **Start the agent**.

## What to try

- **Watch what reaches you.** With 12 requests and a $100 limit, the agent settles nine and brings you three: one refund over the limit, and two where the customer and the records disagree.
- **Move the limit.** A doubtful refund comes to you at any limit.
- **Stop one.** Every refund and reply waits 30 seconds before it leaves.
- **Read the message first.** Each choice shows the words that the customer will get.
- **Wait for order 88228.** The payment provider goes quiet there. The desk looks for the refund before it tries again, so nobody is paid twice.

## How it works

![A customer writes, Gemini reads the message, the rules decide, and doubtful requests come to a person](docs/images/workflow.svg)

**The model reads, the rules decide, a person settles the doubt.** Gemini says what went wrong for the customer. Plain code checks that against the store's records and decides about money, so nothing a customer or a model writes can move the limit or an amount.

With no key, a stand-in that looks for keywords plays the model. It speaks to ADK the way Gemini does, so everything behind it is the real thing.

## Use Gemini

With a key from [Google AI Studio](https://aistudio.google.com/apikey):

```bash
GOOGLE_API_KEY=your-key uv run refund-desk
```

With your Google Cloud project, after `gcloud auth application-default login`:

```bash
GOOGLE_GENAI_USE_ENTERPRISE=1 GOOGLE_CLOUD_PROJECT=my-project GOOGLE_CLOUD_LOCATION=global uv run refund-desk
```

Then see how well it reads 22 messages, some of them tricky:

```bash
uv run adk eval refund_desk evals/reading.evalset.json --config_file_path evals/config.json
```

## Put it on Google Cloud

```bash
PROJECT=my-project PEOPLE="user:me@example.com" ./deploy.sh
```

![Two Cloud Run services, Cloud Tasks, Firestore and Gemini, behind Identity-Aware Proxy](docs/images/architecture.svg)

It creates billable resources. The [runbook](docs/runbook.md) says how to look inside, stop it and remove it.

## Read more

| Document | What it holds |
|---|---|
| [Technical design](docs/technical-design.md) | Architecture, sequence diagrams, data, API, security, tests and the decisions behind them |
| [Runbook](docs/runbook.md) | Deploy, watch, stop, go back, remove |

| Code | What it holds |
|---|---|
| `refund_desk/agent.py` | The ADK agent, its tools and the wait for a person |
| `refund_desk/rules.py` | The store's rules, with no model in them |
| `refund_desk/desk.py` | Every change of state, and how a refund goes out |
| `refund_desk/systems.py` | The store's own systems. These read sample data |
| `web/` | The page, built with [`@pix-ui/react`](https://github.com/Digital-With-Deep/pix) |

## Make it yours

1. **Your systems:** replace the bodies in `refund_desk/systems.py`, and send real mail where `desk.py` says so.
2. **Your rules:** change `refund_desk/rules.py`, then run `uv run pytest`.
3. **Your messages:** add real ones to `evals/make.py`, so you can see how well the model reads your customers.

This is a sample. Every person, order and amount in it is made up, and no real money moves.
