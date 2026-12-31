# Refund desk: technical design

A small store gets refund requests all day. Most are clear, a few are not. An agent settles the clear ones and brings a person the rest, with both sides of the story and a safe choice ready.

![How the refund desk works: a customer writes, Gemini reads the message, the rules decide, and doubtful requests come to a person](images/workflow.svg)

## What it has to do

| Need | How we know it holds |
|---|---|
| Money only moves when the store's records back up the customer | `test_a_wrong_reading_never_refunds_what_the_records_dont_back_up` |
| Nothing over the limit, and nothing in doubt, goes out without a person | `test_nine_are_settled_and_three_wait_for_a_person` |
| A customer's message can't change a rule, an amount or another order | `test_a_model_that_was_talked_round_still_cant_refund_without_records` |
| Nobody is paid twice, even when the payment provider goes quiet or a worker stops halfway | The four payment tests in `tests/test_desk.py` |
| A person can stop anything for 30 seconds | `test_a_stopped_refund_comes_back_and_can_be_answered_again` |
| Two people answering at once count once | `test_two_answers_at_once_count_once` |
| When the model fails, a person gets the request | `test_when_the_model_fails_a_person_gets_the_request` |

**Left out on purpose:** reading a real mailbox, sending real mail, partial refunds, more than one store, and a queue shared out between several people.

## The main idea

**The model reads, the rules decide, a person settles the doubt.**

Gemini does one thing that code is bad at: it reads what a customer wrote and says which of six problems it describes. It never picks an amount and never decides on a refund. Those come from `rules.py`, which reads the store's records again and gives the same answer every time.

That split keeps the risk small. The worst a wrong or tricked reading can do is pick another problem, and each problem still needs its own proof in the records.

## Architecture

![Architecture: a support person signs in through Identity-Aware Proxy to a Cloud Run service, which hands work to a second Cloud Run service through Cloud Tasks. Firestore keeps the state, and Gemini reads the messages](images/architecture.svg)

| Part | Job | Why this one |
|---|---|---|
| Agent Development Kit (ADK) 2 | Runs the agent, its tools and the wait for a person | Its tool confirmation pauses a run and wakes it with the answer |
| Gemini 3.8 Flash | Reads the message | Quick, and more than able for one reading. `REFUND_DESK_MODEL` changes it |
| Cloud Run, two services | `refund-desk` serves people, `refund-desk-worker` serves Cloud Tasks | IAP turns away service calls to the page, so the worker stands apart. Each gets only the rights it needs |
| Cloud Tasks, two queues | `check` hands out one request at a time. `send` calls back after 30 seconds | The wait survives a restart, and Cloud Run can sleep in between |
| Firestore | Requests, settings and ADK sessions | It writes only when nothing has changed since the read, which lets one answer win. ADK's tool confirmation doesn't work with its SQL and Agent Engine session stores |
| Identity-Aware Proxy (IAP) | Sign-in, and the name on each answer | No sign-in code of our own |

On your computer the same code runs in one process, with the store and the queues in memory.

### Inside the worker

```mermaid
flowchart LR
  server["server.py<br/>routes"] --> agent["agent.py<br/>ADK agent and tools"]
  agent --> model["Gemini, or standin.py"]
  agent --> desk["desk.py<br/>every change of state"]
  desk --> rules["rules.py<br/>findings and amounts"]
  desk --> systems["systems.py<br/>orders, courier, payments"]
  desk --> store["store.py<br/>memory or Firestore"]
  desk --> queues["queues.py<br/>in the app or Cloud Tasks"]
```

## The screen

One question at a time: what does the customer say, what do the records say, and what is the safe thing to do. What the agent settled sits below, and each row can still be stopped.

![The desk with three requests that need a person, in light](images/needs-you.png)

<table>
<tr><td width="70%"><img src="images/needs-you-dark.png" alt="The same screen in dark"></td><td><img src="images/phone.png" alt="The same screen on a phone, where the first request fills the screen"></td></tr>
<tr><td>In dark</td><td>On a phone</td></tr>
</table>

After three answers, everything waits its 30 seconds and then goes out:

![The desk after a person answered all three, with a button to stop each one](images/answered.png)

## Sequence diagrams

### A clear request

```mermaid
sequenceDiagram
  autonumber
  participant T as Cloud Tasks
  participant W as Worker (ADK agent)
  participant G as Gemini
  participant S as Store systems
  participant F as Firestore
  T->>W: check order 88204
  W->>F: take it (waiting to checking)
  W->>G: the customer's message
  G-->>W: call the three lookups
  par three lookups
    W->>S: order and payments
    W->>S: courier
    W->>S: earlier refunds
  end
  W->>G: what they found
  G-->>W: settle(problem = charged_twice)
  Note over W: The rules read the records again.<br/>Two payments, $18.50, under the limit.
  W->>F: held, leaves in 30 seconds
  W->>T: send order 88204, in 30 seconds
  T->>W: send order 88204
  W->>F: take it (held to sending)
  W->>S: refund $18.50
  S-->>W: done
  W->>F: done
```

### A request that needs a person

```mermaid
sequenceDiagram
  autonumber
  actor P as Support person
  participant D as Page and API
  participant W as Worker (ADK agent)
  participant F as Firestore
  participant T as Cloud Tasks
  W->>W: settle(problem = never_arrived)
  Note over W: The courier has a photo at the door,<br/>so the records disagree with the customer.
  W->>W: request_confirmation (ADK pauses the run)
  W->>F: needs you, both sides, and the waiting call
  P->>D: opens the desk
  D->>F: read
  D-->>P: a card with a safe choice first
  P->>D: "Ask the courier to check"
  D->>F: take the waiting call (only one answer can)
  D->>D: ADK wakes settle with the answer. No model call
  D->>F: held, leaves in 30 seconds
  D->>T: send, in 30 seconds
```

### The payment provider goes quiet

```mermaid
sequenceDiagram
  autonumber
  participant W as Worker
  participant S as Payment provider
  participant F as Firestore
  W->>S: refund order 88228
  S--xW: no answer
  W->>S: is there a refund for order 88228?
  alt it went out
    S-->>W: yes
    W->>F: done, with a note
  else it didn't
    S-->>W: no
    W->>S: refund once more
    alt still no answer, and still no refund there
      W->>F: back to a person: nothing has gone out
    else confirmed
      W->>F: done, with a note
    end
  end
```

## The life of a request

```mermaid
stateDiagram-v2
  [*] --> waiting
  waiting --> checking: the agent takes it
  checking --> held: clear, within the limit
  checking --> needs_you: over the limit, in doubt, or the agent failed
  needs_you --> held: a person answers
  held --> needs_you: a person stops it
  held --> sending: 30 seconds are over
  sending --> done
  sending --> needs_you: the provider stays quiet
  done --> [*]
```

Every arrow is one checked write in `desk.py`: it goes through only from the state it starts from, and only when nobody else has written since. A late or repeated call changes nothing.

## Data

```mermaid
erDiagram
  refund_requests ||--o| adk_sessions : "session"
  refund_requests {
    string order PK
    string customer
    string says
    string phase
    list steps "what the agent looked up"
    string problem "the model's reading"
    map finding "kind, amount, reason, messages"
    number limit "when it was checked"
    map confirmation "the ADK call that waits"
    string act
    string by "agent, or the person's email"
    number leaves_at
  }
  refund_desk_settings {
    bool running
    number limit
  }
```

## API

All calls need a sign-in through IAP. Calls that change something also need the header `X-Refund-Desk: 1`, which a form on another site can't send. The full description is at `/docs` while the app runs.

| Call | Does |
|---|---|
| `GET /api/desk` | The whole desk. The page asks once a second |
| `POST /api/start`, `/api/pause` | Lets the agent take new requests, or not |
| `POST /api/limit` | Sets how much it may refund alone |
| `POST /api/requests/{order}/decide` | A person's answer: `refund`, `reply`, `ask` or `decline`. 409 when someone was first |
| `POST /api/requests/{order}/stop` | Takes back something that is waiting to leave |
| `POST /internal/check`, `/internal/send` | On the worker only, for Cloud Tasks |

## Security

| Risk | Answer |
|---|---|
| A message that gives the agent orders | The model can only name one of six problems. The rules read the records themselves |
| The model asks about another customer | Tools take the order from the session, never from the model |
| Someone calls the worker | Cloud Run lets in only the Cloud Tasks account |
| Someone fakes the sign-in header | Only IAP may call the page's service, and IAP sets that header itself |
| A leaked key | There is none. Each service signs in to Google Cloud with its own account |
| Too many rights | The page's account can't call Gemini. Neither account can change the project |

The desk holds names, orders and messages. Decide how long to keep them before you use real ones: nothing is deleted by itself.

## When something fails

| What fails | What happens |
|---|---|
| Gemini is busy | Up to four tries, then the request goes to a person |
| The agent never reaches `settle` | The request goes to a person |
| The worker stops during a check | Cloud Tasks calls again, and the check starts over |
| The worker stops during a refund | Cloud Tasks calls again, and it looks for the refund before it sends one |
| The page loses its connection | It says so, and keeps trying |

## How it is tested

| Layer | What runs | Needs |
|---|---|---|
| Rules, agent, desk, API | `uv run pytest`, through the real ADK runner with a stand-in for the model | Nothing |
| The same on Firestore | The same tests again, on Google's emulator | Java |
| Reading | `adk eval`, 22 messages: the 12 samples and 10 harder ones, with two that try to give orders | A Gemini key or a project |
| The page | Type check and build | Node |

The stand-in looks for keywords. It reads the 12 samples and fails on eight of the harder ten, so the evaluation can tell a reader from a word list. **We haven't scored Gemini on it yet.** Run it before you trust the desk with real customers, and set your own bar.

## Decisions

1. **Rules decide, not the model.** A model that picks refunds would handle odd cases better, but nobody could say in advance what it would do with money.
2. **Everything waits 30 seconds.** It costs the customer nothing and gives a person a way back that a sent refund doesn't have.
3. **The page asks every second** instead of holding a connection open. One desk has a few viewers, so the simple way is enough. Firestore listeners are the next step for many.
4. **A stand-in model ships with the app.** People can try all of it with no key. It speaks to ADK like a real model, so the tests run the same code.
5. **One check at a time.** A person can follow along, and the limit applies in order. Raise `--max-concurrent-dispatches` when the line gets long.

## Not built yet

- Traces in Cloud Trace. The services write plain logs to Cloud Logging.
- Alerts, for example when many requests come back to a person.
- A real mailbox and payment provider in `systems.py`.
