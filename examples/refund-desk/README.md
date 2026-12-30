# Refund desk

A small agent app: an agent works through a store's refund requests, settles the clear ones, and brings a person the few it shouldn't decide alone. It runs without an API key.

## Run it

```bash
npx degit Digital-With-Deep/pix/examples/refund-desk refund-desk
cd refund-desk
npm install
npm run dev
```

Open the URL printed in the terminal and press **Start the agent**.

## What to try

- **Watch what reaches you.** With 12 requests and a $100 limit, the agent settles nine and brings you three: one refund over the limit, and two where the customer and the records disagree.
- **Move the limit.** The panel says what the agent would settle alone at that limit. A doubtful refund comes to you at any limit.
- **Stop one.** Every refund and reply waits 30 seconds before it leaves.
- **Read the message first.** Each choice shows the words that the customer will get.
- **Wait for order 88228.** The payment provider goes quiet there. The agent looks for the refund before it tries again, so nobody is paid twice.

## How it works

There is no model in here. The agent looks things up and follows rules, so the same request always gets the same answer.

| File | What it holds |
|---|---|
| `src/agent.ts` | The steps the agent takes, the rules it follows and how it sends a refund |
| `src/tools.ts` | The five calls it can make. They read sample data |
| `src/data.ts` | The sample requests and records. All of it is made up |
| `src/useDesk.ts` | What waits, what needs a person and what is about to leave |
| `src/App.tsx`, `src/Case.tsx` | The screen, built with `@pix-ui/react` |

`npm test` checks the rules and the retry. It needs Node 22.18 or later.

## Make it yours

1. **Your systems:** replace the bodies in `src/tools.ts` with calls to your own backend. Keep keys on the server, not in this page. **Ask the courier to check** only writes to the customer here, so add your courier's call to it.
2. **Your rules:** change `judge` in `src/agent.ts`.
3. **A model:** let it read the customer's message, call the same tools and write the reply. Keep `judge` as the check on what may leave without a person.

This is a sample, not a payment system. It has no sign-in and forgets everything on reload.
