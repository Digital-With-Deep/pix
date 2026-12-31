# Expense agent: technical design

People send expenses. Most fit the company's policies or plainly don't, and somebody still reads every one. This agent reads them all, approves or denies what the policies settle, and brings a person the rest. The people who own the policies change them on a page.

![How the expense agent works: an expense comes in, Gemini reads it, the policies decide, and what they don't cover comes to a person](images/workflow.svg)

## What it has to do

| Need | How we know it holds |
|---|---|
| Approve, deny or ask a person, by the policies in use | `test_ten_are_decided_alone_and_six_wait_for_a_person` |
| What no policy covers, or nobody can tell, goes to a person | `test_what_no_policy_covers_goes_to_a_person`, `test_a_missing_fact_never_approves` |
| Policies change without code, and count from the next expense on | `test_a_new_policy_counts_from_the_next_expense_and_old_decisions_keep_their_version` |
| Editors see what a change would do before it counts | `test_a_draft_shows_what_would_come_out_differently_and_changes_nothing` |
| Every decision can be traced to a policy, a version and a quote | The same tests read `decision`, `version` and `reading` |
| Nothing written on a note or a receipt can approve an expense or change its amount | `test_a_tricked_model_cant_approve_or_change_the_amount` |
| Nobody is paid twice | The four payroll tests in `tests/test_desk.py` |
| Nobody answers their own expense | `test_nobody_answers_their_own_expense` |

**Left out on purpose:** paying part of an expense, more than one currency, more than one set of policies, and two approvals for one expense.

## The main idea

**The model reads, your policies decide, a person settles the rest.**

Reading a receipt is easy for a model and hard for code. Deciding by a rule is the other way round. So each does its own part, and the line between them is a list of facts.

| Fact | Comes from |
|---|---|
| Amount, cost per person, cost per night, how long ago it was bought, whether there is a receipt | The claim |
| Whether it was sent before, this person's total for 30 days | The company's records |
| Category, and the total on the receipt | The model, checked |
| Statements in your own words, like "a client was there" | The model, checked |

Two checks stand behind the model. A yes counts only with a quote that really is in the note or on the receipt. A total counts only when the receipt shows that number. What fails the check becomes "couldn't tell", and that goes to a person whenever a policy needs it.

## Policies

A policy has a name, an outcome, one or more conditions that all have to hold, and the words that the employee reads.

```json
{
  "id": "alcohol", "name": "Alcohol without a client", "outcome": "ask", "tell": "Was a client with you?",
  "when": [
    { "fact": "says:alcohol", "op": "is", "value": true },
    { "fact": "says:client", "op": "is", "value": false }
  ]
}
```

On the page, that reads: **Ask a person when** the receipt shows alcohol, and nothing shows that a client was there.

```mermaid
flowchart TD
  start["All the facts about one expense"] --> deny{"Does a policy<br/>deny it?"}
  deny -->|yes| no["Deny, with its reason"]
  deny -->|no| ask{"Does a policy ask for a person,<br/>or need a fact nobody can tell?"}
  ask -->|yes| person["A person decides"]
  ask -->|no| approve{"Does a policy<br/>approve it?"}
  approve -->|yes| yes["Approve"]
  approve -->|no| person
```

The order of the policies never matters, so nobody has to think about it. Approving is the only outcome that needs a policy to say so, which makes an empty set of policies safe: everything goes to a person.

### Changing them

A change is a draft until someone publishes it. The draft runs over every expense that the agent has read, and the page lists the ones that would come out differently. An expense can't be told when a policy asks for something that the agent hasn't read for, and the page says that too, instead of guessing.

Publishing makes a new version. A version never changes, and going back to an old one publishes it again as the newest. Each expense keeps the number of the version that decided it.

## Architecture

![Architecture: people sign in through Identity-Aware Proxy to a Cloud Run service, which hands work to a second Cloud Run service through Cloud Tasks. Firestore keeps the state, and Gemini reads the receipts](images/architecture.svg)

| Part | Job | Why this one |
|---|---|---|
| Agent Development Kit (ADK) 2 | Runs the agent, its tool and the wait for a person | Its tool confirmation pauses a run and wakes it with the answer |
| Gemini 3.8 Flash | Reads the receipt and the note | Quick, and one call for each expense. `EXPENSE_AGENT_MODEL` changes it |
| Cloud Run, two services | `expense-agent` serves people, `expense-agent-worker` serves Cloud Tasks | IAP turns away service calls to the page, so the worker stands apart. Each gets only the rights it needs |
| Cloud Tasks, two queues | `review` hands out one expense at a time. `send` calls back after 30 seconds | The wait survives a restart, and Cloud Run can sleep in between |
| Firestore | Expenses, every version of the policies, and ADK sessions | It writes only when nothing has changed since the read, which lets one answer win, and one editor. ADK's tool confirmation doesn't work with its SQL and Agent Engine session stores |
| Identity-Aware Proxy (IAP) | Sign-in, and the name on each answer and version | No sign-in code of our own |

On your computer the same code runs in one process, with the store and the queues in memory.

### Inside the worker

```mermaid
flowchart LR
  server["server.py<br/>routes"] --> agent["agent.py<br/>ADK agent and its tool"]
  agent --> model["Gemini, or standin.py"]
  agent --> reading["reading.py<br/>quotes checked, facts"]
  agent --> desk["desk.py<br/>every change of state"]
  desk --> policy["policy.py<br/>decides"]
  desk --> systems["systems.py<br/>earlier expenses, payroll"]
  desk --> store["store.py<br/>memory or Firestore"]
  desk --> queues["queues.py<br/>in the app or Cloud Tasks"]
```

## The screens

**Expenses** shows one expense that needs a person at a time: why it came, the receipt with the line that matters marked, and three answers. The others wait below, and so does everything that the agent decided, each with the policy behind it.

![The expenses screen in light, with Priya's dinner open and the line with the beers marked on the receipt](images/needs-you.png)

<table>
<tr><td width="70%"><img src="images/needs-you-dark.png" alt="The same screen in dark"></td><td><img src="images/phone.png" alt="The same screen on a phone, where the first expense fills the screen"></td></tr>
<tr><td>In dark</td><td>On a phone</td></tr>
</table>

**Policies** shows every policy as a sentence, under what it does. A draft sits beside them with what it would change.

![The policies screen with a draft: meals up to $70 a person would send one approved dinner to a person](images/policies.png)

A policy is made of choices, not code. Conditions in your own words are for what the fixed facts don't cover:

![The form for a policy, with two conditions in plain words: the receipt shows alcohol, and nothing shows that a client was there](images/editor.png)

## Sequence diagrams

### An expense that the policies settle

```mermaid
sequenceDiagram
  autonumber
  participant T as Cloud Tasks
  participant W as Worker (ADK agent)
  participant G as Gemini
  participant S as Company systems
  participant F as Firestore
  T->>W: review E-2042
  W->>F: take it (waiting to reviewing)
  W->>F: the policies in use
  W->>G: the expense, and the statements to check
  G-->>W: review(meals, 288.00, alcohol: yes, "2 bottles red wine", client: yes, "Client dinner...")
  Note over W: Are the quotes and the total really there? They are.
  W->>S: this person's earlier expenses
  Note over W: The policies decide. A client was there,<br/>and $72 a person is within $75. Approve.
  W->>F: held, with the facts, the policy and version 1
  W->>T: send E-2042, in 30 seconds
  T->>W: send E-2042
  W->>S: add $288.00 to their pay
  S-->>W: done
  W->>F: done
```

### An expense that needs a person

```mermaid
sequenceDiagram
  autonumber
  actor P as Approver
  participant D as Page and API
  participant W as Worker (ADK agent)
  participant F as Firestore
  participant T as Cloud Tasks
  W->>W: review(meals, alcohol: yes, client: no)
  Note over W: "Alcohol without a client" fits, so ask a person.
  W->>W: request_confirmation (ADK pauses the run)
  W->>F: needs you, the reason, and the waiting call
  P->>D: opens the page
  D->>F: read
  D-->>P: why it came, and the receipt with the line marked
  P->>D: "Ask Priya"
  D->>D: is it the approver's own expense? No
  D->>F: take the waiting call (only one answer can)
  D->>D: ADK wakes review with the answer. No model call
  D->>F: held, goes out in 30 seconds
  D->>T: send, in 30 seconds
```

### Changing a policy

```mermaid
sequenceDiagram
  autonumber
  actor E as Policy editor
  participant D as Page and API
  participant F as Firestore
  E->>D: meals up to $70 a person
  D->>F: the expenses that the agent has read
  D-->>E: E-2042 would ask a person instead of being approved
  E->>D: put version 2 in use, written against version 1
  D->>D: is this person an editor? Is it complete?
  D->>F: create version 2
  alt nobody was first
    F-->>D: created
    D-->>E: version 2 is in use
  else someone published version 2 already
    F-->>D: that number exists
    D-->>E: someone else changed them while you were editing
  end
```

### Payroll goes quiet

```mermaid
sequenceDiagram
  autonumber
  participant W as Worker
  participant S as Payroll
  participant F as Firestore
  W->>S: add E-2044 to their pay
  S--xW: no answer
  W->>S: is E-2044 in their pay?
  alt it went in
    S-->>W: yes
    W->>F: done, with a note
  else it didn't
    S-->>W: no
    W->>S: add it once more
    alt still no answer, and still not there
      W->>F: back to a person: nothing has gone in
    else confirmed
      W->>F: done, with a note
    end
  end
```

## The life of an expense

```mermaid
stateDiagram-v2
  [*] --> waiting
  waiting --> reviewing: the agent takes it
  reviewing --> held: a policy approves or denies it
  reviewing --> needs_you: a policy asks, none covers it, or the agent failed
  needs_you --> held: a person answers
  held --> needs_you: a person stops it
  held --> sending: 30 seconds are over
  sending --> done
  sending --> needs_you: payroll stays quiet
  done --> needs_you: a no that someone looks at again
  done --> [*]
```

Every arrow is one checked write in `desk.py`: it goes through only from the state it starts from, and only when nobody else has written since. A late or repeated call changes nothing.

## Data

```mermaid
erDiagram
  expense_policies ||--o{ expenses : "version"
  expenses ||--o| adk_sessions : "session"
  expenses {
    string id PK
    string person
    string email
    string merchant
    number amount
    string note
    list receipt "its lines, or nothing"
    string phase
    map reading "category, total, each statement with its quote"
    map facts "what the policies saw"
    map decision "outcome, policies, reason"
    number version "of the policies that decided"
    map messages "the words for each answer"
    string act
    string by "agent, or the person's email"
    number leaves_at
  }
  expense_policies {
    number version PK
    map policies "statements and rules"
    string by
    number at
    string what "what changed, in a line"
  }
```

## API

All calls need a sign-in through IAP. Calls that change something also need the header `X-Expense-Agent: 1`, which a form on another site can't send. The full description is at `/docs` while the app runs.

| Call | Does |
|---|---|
| `GET /api/desk` | Every expense and how it stands. The page asks once a second |
| `POST /api/start`, `/api/pause` | Lets the agent take new expenses, or not |
| `POST /api/expenses` | Sends an expense, in the name of whoever is signed in |
| `POST /api/expenses/{id}/answer` | A person's answer: `approve`, `deny` or `ask`. 409 when someone was first, 403 for your own |
| `POST /api/expenses/{id}/stop`, `/look-again` | Takes back something that is waiting to go out, or a no |
| `GET /api/policies` | Every version, the one in use first |
| `POST /api/policies/try` | What a draft would decide. Changes nothing |
| `POST /api/policies` | Publishes a draft. Editors only. 409 when it was written against an old version |
| `POST /internal/review`, `/internal/send` | On the worker only, for Cloud Tasks |

## Security

| Risk | Answer |
|---|---|
| A note or a receipt that gives the agent orders | The model can only fill in the reading. It has no way to approve, and the amount comes from the claim |
| A model that is talked into a "yes" | A yes needs a quote that is really there |
| A model that is talked into a "no" | This one stays open: "no alcohol" has nothing to quote. The money limits still hold, and large amounts go to a person. Keep a limit on every policy that approves. The page warns when one is missing |
| Someone approves their own expense | The server refuses it |
| Someone changes a policy to let their own expense through | Only editors can publish. Every version keeps a name and a time, and can't be changed |
| The model asks about another expense | The tool takes the expense from the session, never from the model |
| Someone calls the worker | Cloud Run lets in only the Cloud Tasks account |
| Someone fakes the sign-in header | Only IAP may call the page's service, and IAP sets that header itself |
| A leaked key | There is none. Each service signs in to Google Cloud with its own account |

Everyone who can open the page can read every expense on it. The app holds names, amounts and receipts: decide who that should be, and how long to keep them, before you use real ones. Nothing is deleted by itself.

## When something fails

| What fails | What happens |
|---|---|
| Gemini is busy | Up to four tries, then the expense goes to a person |
| The agent never reaches `review` | The expense goes to a person |
| The model leaves a statement out, or makes up a quote | "Couldn't tell", and a person decides if a policy needs it |
| The worker stops during a review | Cloud Tasks calls again, and the review starts over |
| The worker stops during a payment | Cloud Tasks calls again, and it looks for the payment before it sends one |
| The page loses its connection | It says so, and keeps trying |

## How it is tested

| Layer | What runs | Needs |
|---|---|---|
| Policies, reading, agent, desk, API | `uv run pytest`, through the real ADK runner with a stand-in for the model | Nothing |
| The same on Firestore | The same tests again, on Google's emulator | Java |
| The page's own copy of the policy rules | 300 random sets of policies, decided in Python and in the page, have to come out the same | Node |
| Reading | `adk eval`, 26 expenses: the 16 samples and 10 harder ones, with two that try to give orders | A Gemini key or a project |
| The page | Type check and build | Node |

The stand-in looks for keywords. It reads the 16 samples and fails on nine of the harder ten, so the evaluation can tell a reader from a word list. **We haven't scored Gemini on it yet, and we haven't deployed it to Google Cloud.** Do both before you trust it with real expenses, and set your own bar.

## Decisions

1. **Policies are data, and code decides by them.** A model that reads a policy document and decides would need no form to fill in. Nobody could say in advance what it would do, or show why it did it.
2. **Statements in plain words are the exception.** They let you ask for things that no fixed list of facts has. The model answers them one by one, with a quote, and the policy still decides what the answer means.
3. **A no is stronger than a question, and a question than a yes.** That way the order of the policies never matters.
4. **One call to the model.** It gets the whole expense and all the statements at once. Asking one by one would cost more and wouldn't read better.
5. **A new policy doesn't touch old decisions.** People were told something. The draft shows them, and a person can bring a no back.
6. **The page has its own copy of the policy rules.** It describes a policy while you write it. The server decides, and a test holds the two together.
7. **A stand-in model ships with the app.** People can try all of it with no key. It speaks to ADK like a real model, so the tests run the same code.

## Not built yet

- Photos of receipts. The app takes the receipt as text. Gemini reads pictures, so the next step is to keep the photo in Cloud Storage and hand it over with the note.
- Reading the employee's reply. "Ask" sends a question, and nothing picks up the answer yet.
- A spot check: one in twenty approved expenses to a person, to catch what the policies miss.
- Real payroll, mail and earlier expenses in `systems.py`.
- Traces and alerts. The services write plain logs to Cloud Logging.
