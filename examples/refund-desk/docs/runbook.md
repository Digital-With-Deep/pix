# Refund desk: runbook

## Deploy

You need a Google Cloud project with billing, the [gcloud CLI](https://cloud.google.com/sdk/docs/install), and the right to create services and accounts in that project.

```bash
gcloud auth login
PROJECT=my-project PEOPLE="user:me@example.com" ./deploy.sh
```

The script prints the address when it is done. Run it again to update. In a project outside an organization, turn on Identity-Aware Proxy (IAP) once in the console first.

| Setting | Default | Changes |
|---|---|---|
| `REGION` | `us-central1` | Where the services, queues and database run |
| `MODEL` | `gemini-3.8-flash` | The Gemini model |
| `MODEL_LOCATION` | `global` | Where Gemini runs. Pick a region when your data has to stay there |

## Look inside

```bash
gcloud run services logs read refund-desk-worker --region=us-central1 --limit=50
gcloud tasks list --queue=refund-desk-send --location=us-central1
```

## When something is wrong

| You see | Look at | Then |
|---|---|---|
| Nothing gets checked | Is the desk paused? Is the queue? `gcloud tasks queues describe refund-desk-check` | Press **Resume checking**, or `gcloud tasks queues resume` |
| Every request comes to a person | The worker's log for "The agent stopped" | Most often Gemini's quota, or the worker's `aiplatform.user` role |
| Refunds stay on "leaves in 0 s" | The send queue and the worker's log | Tasks wait there and run when the worker is back |
| Someone can't sign in | Who has `iap.httpsResourceAccessor` on `refund-desk` | Add them to `PEOPLE` and deploy again |

**Stop everything now:** pause both queues. Nothing leaves while they are paused, and nothing is lost.

```bash
gcloud tasks queues pause refund-desk-send --location=us-central1
gcloud tasks queues pause refund-desk-check --location=us-central1
```

## Go back a version

```bash
gcloud run revisions list --service=refund-desk-worker --region=us-central1
gcloud run services update-traffic refund-desk-worker --to-revisions=REVISION=100 --region=us-central1
```

Do the same for `refund-desk`.

## Remove it

This deletes the services, the queues and the image. The Firestore data stays until you delete it.

```bash
gcloud run services delete refund-desk refund-desk-worker --region=us-central1
gcloud tasks queues delete refund-desk-check --location=us-central1
gcloud tasks queues delete refund-desk-send --location=us-central1
gcloud artifacts repositories delete refund-desk --location=us-central1
```
