#!/usr/bin/env bash
# Put the refund desk on Google Cloud. Safe to run again: it keeps what is there and updates the two services.
#
#   PROJECT=my-project PEOPLE="user:me@example.com" ./deploy.sh
#
# PEOPLE lists who may open the desk, with a space between them: user:..., group:... or domain:...
# This creates billable resources. docs/runbook.md says how to remove them.
set -euo pipefail

: "${PROJECT:?Set PROJECT to your Google Cloud project ID}"
: "${PEOPLE:?Set PEOPLE to who may open the desk, for example user:me@example.com}"
REGION="${REGION:-us-central1}"
MODEL="${MODEL:-gemini-3.8-flash}"
IMAGE="$REGION-docker.pkg.dev/$PROJECT/refund-desk/app:$(date +%Y%m%d-%H%M%S)"
NUMBER="$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')"
export CLOUDSDK_CORE_PROJECT="$PROJECT"

account() { echo "refund-desk-$1@$PROJECT.iam.gserviceaccount.com"; }
have() { "$@" >/dev/null 2>&1; }

echo "1/6 Turning on the services"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  firestore.googleapis.com cloudtasks.googleapis.com aiplatform.googleapis.com iap.googleapis.com

echo "2/6 Accounts, each with only what it needs"
for name in web worker tasks; do
  have gcloud iam service-accounts describe "$(account $name)" ||
    gcloud iam service-accounts create "refund-desk-$name" --display-name="Refund desk: $name"
done
grant() { gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$(account "$1")" --role="$2" --condition=None >/dev/null; }
for name in web worker; do
  grant $name roles/datastore.user
  grant $name roles/cloudtasks.enqueuer
  # Both hand Cloud Tasks the account that it signs its calls with.
  gcloud iam service-accounts add-iam-policy-binding "$(account tasks)" \
    --member="serviceAccount:$(account $name)" --role=roles/iam.serviceAccountUser >/dev/null
done
grant worker roles/aiplatform.user # only the worker calls Gemini

echo "3/6 Firestore, the queues and a place for the image"
have gcloud firestore databases describe --database='(default)' ||
  gcloud firestore databases create --location="$REGION"
have gcloud tasks queues describe refund-desk-check --location="$REGION" ||
  gcloud tasks queues create refund-desk-check --location="$REGION" --max-concurrent-dispatches=1 --max-attempts=3
have gcloud tasks queues describe refund-desk-send --location="$REGION" ||
  gcloud tasks queues create refund-desk-send --location="$REGION" --max-attempts=10
have gcloud artifacts repositories describe refund-desk --location="$REGION" ||
  gcloud artifacts repositories create refund-desk --location="$REGION" --repository-format=docker

echo "4/6 Building the image"
gcloud builds submit --tag "$IMAGE"

# Gemini answers on its global endpoint. Set MODEL_LOCATION when your data has to stay in one region.
SHARED="GOOGLE_CLOUD_PROJECT=$PROJECT,GOOGLE_CLOUD_LOCATION=${MODEL_LOCATION:-global},GOOGLE_GENAI_USE_ENTERPRISE=1,REFUND_DESK_MODEL=$MODEL"
SHARED+=",TASKS_PARENT=projects/$PROJECT/locations/$REGION,TASKS_CALLER=$(account tasks)"

echo "5/6 The worker, which only Cloud Tasks may call"
gcloud run deploy refund-desk-worker --image="$IMAGE" --region="$REGION" --no-allow-unauthenticated \
  --service-account="$(account worker)" --set-env-vars="$SHARED,REFUND_DESK_ROLE=worker,WORKER_URL=https://pending.invalid"
WORKER_URL="$(gcloud run services describe refund-desk-worker --region="$REGION" --format='value(status.url)')"
gcloud run services update refund-desk-worker --region="$REGION" --update-env-vars="WORKER_URL=$WORKER_URL"
gcloud run services add-iam-policy-binding refund-desk-worker --region="$REGION" \
  --member="serviceAccount:$(account tasks)" --role=roles/run.invoker >/dev/null

echo "6/6 The page, behind Identity-Aware Proxy (IAP)"
gcloud run deploy refund-desk --image="$IMAGE" --region="$REGION" --no-allow-unauthenticated --iap \
  --service-account="$(account web)" --set-env-vars="$SHARED,REFUND_DESK_ROLE=web,WORKER_URL=$WORKER_URL"
gcloud beta services identity create --service=iap.googleapis.com --project="$PROJECT" >/dev/null
gcloud run services add-iam-policy-binding refund-desk --region="$REGION" \
  --member="serviceAccount:service-$NUMBER@gcp-sa-iap.iam.gserviceaccount.com" --role=roles/run.invoker >/dev/null
for person in $PEOPLE; do
  gcloud iap web add-iam-policy-binding --member="$person" --role=roles/iap.httpsResourceAccessor \
    --region="$REGION" --resource-type=cloud-run --service=refund-desk >/dev/null
done

echo "Ready: $(gcloud run services describe refund-desk --region="$REGION" --format='value(status.url)')"
