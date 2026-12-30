# Expense agent: runbook

## Deploy

You need a Google Cloud project with billing, the [gcloud CLI](https://cloud.google.com/sdk/docs/install), and the right to create services and accounts in that project.

```bash
gcloud auth login
PROJECT=my-project PEOPLE="user:me@example.com user:sam@example.com" EDITORS="me@example.com" ./deploy.sh
```

The script prints the address when it is done. Run it again to update. In a project outside an organization, turn on Identity-Aware Proxy (IAP) once in the console first.

| Setting | Default | Changes |
|---|---|---|
| `PEOPLE` | none, you set it | Who may open the page, send an expense and answer the ones that need a person |
| `EDITORS` | none, you set it | Which of them may change the policies. Email addresses with a space between them |
| `REGION` | `us-central1` | Where the services, queues and database run |
| `MODEL` | `gemini-3.8-flash` | The Gemini model |
| `MODEL_LOCATION` | `global` | Where Gemini runs. Pick a region when your data has to stay there |

## Change a policy

1. Open **Policies**, and press **Change** beside one, or add a new one. No code and no deploy.
2. Read **what would come out differently**: the draft runs over every expense that the agent has read.
3. Press **Put version 2 in use**. It counts from the next expense on.

To take it back, press **Go back to version 1** and put that in use. It becomes version 3, so the history stays whole.

## Look inside

```bash
gcloud run services logs read expense-agent-worker --region=us-central1 --limit=50
gcloud tasks list --queue=expense-agent-send --location=us-central1
```

Every policy version is a document in the Firestore collection `expense_policies`, and every expense says which version decided it.

## When something is wrong

| You see | Look at | Then |
|---|---|---|
| Nothing gets reviewed | Is reviewing paused? Is the queue? `gcloud tasks queues describe expense-agent-review` | Press **Resume reviewing**, or `gcloud tasks queues resume` |
| Every expense comes to a person | "Why it came to you" on a few of them | "No policy covers it" means that you need a policy. "The agent couldn't finish" is most often Gemini's quota, or the worker's `aiplatform.user` role |
| It approves or denies something wrong | "What the agent found" on that expense | Wrong facts are a reading problem: add the case to `evals/make.py`. Right facts are a policy problem: change the policy |
| Payments stay on "goes out in 0 s" | The send queue and the worker's log | Tasks wait there and run when the worker is back |
| Someone can't change a policy | `EDITORS` | Add them and deploy again |

**Stop everything now:** pause both queues. Nothing goes out while they are paused, and nothing is lost.

```bash
gcloud tasks queues pause expense-agent-send --location=us-central1
gcloud tasks queues pause expense-agent-review --location=us-central1
```

## Go back a version of the code

```bash
gcloud run revisions list --service=expense-agent-worker --region=us-central1
gcloud run services update-traffic expense-agent-worker --to-revisions=REVISION=100 --region=us-central1
```

Do the same for `expense-agent`.

## Remove it

This deletes the services, the queues and the image. The Firestore data stays until you delete it.

```bash
gcloud run services delete expense-agent --region=us-central1
gcloud run services delete expense-agent-worker --region=us-central1
gcloud tasks queues delete expense-agent-review --location=us-central1
gcloud tasks queues delete expense-agent-send --location=us-central1
gcloud artifacts repositories delete expense-agent --location=us-central1
```
