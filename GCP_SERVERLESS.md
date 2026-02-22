# GCP Serverless Deployment — Cloud Run (backend) + Firebase Hosting (frontend)

This doc contains step-by-step instructions to deploy the monolith-app backend to Google Cloud Run and the frontend to Firebase Hosting. Follow each step carefully; where placeholders appear (e.g. <PROJECT_ID>), replace them with your values.

How to use this document
- From now on, any GCP deployment questions and answers will be appended here.
- After applying changes, follow the “Final clear steps” section at the end to verify your deployment.

A. Serverless — GCP Cloud Run (backend) + Firebase Hosting (frontend)
------------------------------------------------------------------

Prerequisites
- Google Cloud account (billing enabled for some features).
  - You must have a Google Cloud account and create or select a project.
  - Billing is required to use Cloud Run and some related services; free tier credits may apply but billing still must be enabled.
- Install CLI tools: `gcloud` and `firebase`.
  - `gcloud` lets you authenticate, create resources, and deploy to Cloud Run from your terminal.
  - `firebase` lets you deploy the frontend to Firebase Hosting.
  - Make sure both commands work in your terminal before proceeding.
  - Windows install steps (simple):
    1) Install Google Cloud SDK (gcloud):
       - Download and run the installer from: https://cloud.google.com/sdk/docs/install
       - During install, allow it to update your PATH.
    2) Install Firebase CLI:
       - Requires Node.js installed.
       - Run: `npm install -g firebase-tools`
  - Verify installs:
    - `gcloud --version`
    - `firebase --version`

  Troubleshooting `gcloud init` (Windows)
  - If you see `Reachability Check failed` or `ConnectionResetError` to `accounts.google.com`, it usually means a proxy/firewall or network filter is blocking the login URL.
  - Try these fixes (in order):
    1) Use browser-based login manually:
      - Run: `gcloud auth login --no-launch-browser`
      - Copy the URL shown in the terminal into your browser, sign in, and paste the code back.
      steps:
        1. Open Google Cloud SDk which are instaled your local machine
         Run: `gcloud auth login --no-launch-browser`
        2. copy url which is the gave after run first step code and open this url in browser
        Follow the prompts to authorize and configure:

        When prompted to sign in, accept and then sign in to your Google Account in your browser. Click Allow to grant permission to access resources.

        From the list of projects for which you have Owner, Editor, or Viewer permissions, select a project. If you have only one project, gcloud init selects it for you.

        If you have more than 200 projects, you are prompted to enter a project ID, create a project, or list projects. If you choose to create a project, you must also enable billing on it.

        If you have the Compute Engine API enabled, select a default Compute Engine zone
    2) If you are behind a proxy, configure it when prompted by `gcloud init`, or set it explicitly:
      - `gcloud config set proxy/type http`
      - `gcloud config set proxy/address <PROXY_HOST>`
      - `gcloud config set proxy/port <PROXY_PORT>`
    3) If on a corporate/school network, try a different network or a mobile hotspot.
    4) Use Cloud Shell (no local network issues):
      - Open GCP Console → click the Cloud Shell icon → run `gcloud auth login` there.

    After a successful login (next step)
    - Set your project and region, then enable APIs (Step 2):

    ```bash
    1. gcloud config set project <PROJECT_ID>
        ex gcloud config set project gcloud config set project reactnodegqlkafka
    2. gcloud config set run/region us-central1
        gcloud services enable run.googleapis.com containerregistry.googleapis.com secretmanager.googleapis.com
    ```
    - Docker installed locally (for building images).
    - Cloud Run deploys container images, so you must build a Docker image of the backend first.
    - Docker should be running and accessible from your terminal.
    - Your repo contains Dockerfiles (examples already in `cloud_deployement.md`).
    - The backend needs a `Dockerfile` in `monolith-app/backend`.
    - If you plan to containerize the frontend, a `Dockerfile` is needed in `monolith-app/frontend` (optional when using Firebase Hosting).

High-level flow
1. Build and push the backend container to Google Container Registry (GCR) or Artifact Registry.
2. Deploy the container to Cloud Run (fully managed, scales to zero).
3. Build the frontend and deploy to Firebase Hosting (free tier, global CDN).
4. Update frontend `src/apollo/client.js` to point to the Cloud Run URL.

Step-by-step (commands)

1) Authenticate and select a project

```bash
gcloud auth login
gcloud config set project <PROJECT_ID>
gcloud config set run/region us-central1
```

2) Enable required APIs

```bash
gcloud services enable run.googleapis.com containerregistry.googleapis.com secretmanager.googleapis.com
```

3) Build & push backend container (from `monolith-app/backend`)

```bash
cd monolith-app/backend
# build image
docker build -t gcr.io/<PROJECT_ID>/monolith-backend:latest .
# push
docker push gcr.io/<PROJECT_ID>/monolith-backend:latest
```

Notes: If you prefer Artifact Registry, follow GCP docs and use `LOCATION-docker.pkg.dev/<PROJECT_ID>/repo/image:tag`.

4) Deploy to Cloud Run

```bash
gcloud run deploy monolith-backend \
  --image gcr.io/<PROJECT_ID>/monolith-backend:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars DB_HOST=<cloud-sql-host>,DB_USER=<user>,DB_PASSWORD=<password>,KAFKA_BROKER=<broker>,JWT_SECRET=<secret>
```

Notes about secrets & managed DB
- Use Cloud SQL for MySQL; configure a private connection or Cloud SQL Auth Proxy when deploying.
- Store sensitive values in Secret Manager and use `--set-secrets` (Cloud Run supports linking secrets) or configure secrets via the Cloud Console.

5) Frontend: Firebase Hosting (from `monolith-app/frontend`)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Choose build folder as public directory, and configure single-page app
npm run build
firebase deploy --only hosting
```

6) Update frontend GraphQL endpoint
- After Cloud Run deploy, note the service URL (e.g., `https://monolith-backend-xxxxx-uc.a.run.app`). Update `src/apollo/client.js` with:

```javascript
const httpLink = createHttpLink({ uri: 'https://<CLOUD_RUN_URL>/graphql' });
```

and redeploy the frontend if necessary.

Testing and notes
Free-tier notes (important)
- Cloud Run has a free tier for small workloads, and Firebase Hosting has a generous free tier.
- Managed Cloud SQL (MySQL) and managed Kafka typically cost money even at small usage.
- If you want a fully free path for learning, use one of these options:
  - Use a free MySQL-compatible database on the provider’s free tier (limited) or use a small free external DB for learning.
  - Use a free Kafka alternative (or skip Kafka for the first deployment and add it later).
- Always check the current free-tier quotas and pricing in the GCP Console before deploying.

Can I continue with free tier?
- Yes, you can continue if you only deploy the backend to Cloud Run and the frontend to Firebase Hosting (both have free tiers).
- If you add Cloud SQL or managed Kafka, you will likely incur charges (even small usage can cost money).
- To stay free while learning, skip Kafka and use a free or local database option until you are ready to pay.

About screenshots
- I can’t add or embed screenshots directly, but you can paste your screenshots into this file manually.
- If you describe where the screenshot should go (section + title), I’ll add a placeholder caption for you.

Cost-safe learning path (recommended)
1) Deploy only the backend on Cloud Run (free tier).
2) Deploy the frontend on Firebase Hosting (free tier).
3) Temporarily disable Kafka usage in the backend or run it locally during learning.
4) Use a free database option for development, then upgrade to Cloud SQL when ready.

Using Docker from your local setup in GCP
- Yes. Cloud Run runs container images, so the Docker image you build locally is exactly what you deploy to GCP.
- The flow is: build Docker image locally → push to GCP registry (GCR/Artifact Registry) → deploy to Cloud Run.
- Your local `docker-compose.yml` is for local development; in GCP you typically deploy separate services (Cloud Run for backend, Firebase Hosting for frontend, managed DB/Kafka).
- You do not need Docker Compose in GCP for Cloud Run; you only need the backend Dockerfile and the image build/push steps.

Resetting your GCP project (delete old, create new)
Note: I can’t delete projects for you. Follow these steps in the GCP Console or CLI.

Option A — Delete the current project in the Console
1) Go to GCP Console → IAM & Admin → Manage resources.
2) Select the project you want to delete.
3) Click Delete, type the Project ID to confirm, and submit.
4) Wait a few minutes for deletion to complete.

Option B — Create a new project in the Console
1) Open GCP Console → Project selector → New Project.
2) Enter Project name and choose Organization/Location if prompted.
3) Click Create.

Option C — CLI (advanced)
Create a new project:

```bash
gcloud projects create <NEW_PROJECT_ID> --name="My New Project"
gcloud config set project <NEW_PROJECT_ID>
```

Delete a project (irreversible after grace period):

```bash
gcloud projects delete <OLD_PROJECT_ID>
```

After you create the new project
1) Enable billing for the new project in the Console.
2) Re-run the GCP steps in this document (enable APIs, build/push image, deploy Cloud Run, deploy Firebase Hosting).

What to do right after creating a project (next steps)
1) Enable billing for the new project in GCP Console.
2) Open Cloud Shell or your local terminal and run:
  - `gcloud auth login`
  - `gcloud config set project <PROJECT_ID>`
  - `gcloud config set run/region us-central1`
3) Enable required APIs (Step 2 below).

Step tracking (checklist)
- [ ] Step 1: Project created in GCP Console
- [ ] Step 2: Billing enabled for project
-    - Meaning: the project is linked to a billing account so paid services (like Cloud Run/Cloud SQL) can be used.
-    - How to verify: GCP Console → Billing → Your project should show “Billing enabled”.
-    - If not enabled: click “Link a billing account” and select your billing account.
    - Meaning: the project is linked to a billing account so paid services (like Cloud Run/Cloud SQL) can be used.
    - How to verify (Console): GCP Console → Billing → Your project should show “Billing enabled”.
    - How to verify (CLI):
      - `gcloud billing projects describe <PROJECT_ID>`
      - Look for `billingEnabled: true`
    - If not enabled: click “Link a billing account” and select your billing account.
- [ ] Step 3: Logged in with `gcloud auth login`
- [ ] Step 4: Project set in CLI (`gcloud config set project <PROJECT_ID>`)
- [ ] Step 5: Region set (`gcloud config set run/region us-central1`)
- [ ] Step 6: APIs enabled (Cloud Run, Container Registry, Secret Manager)
- [ ] Step 7: Backend Docker image built locally
- [ ] Step 8: Backend image pushed to registry
- [ ] Step 9: Backend deployed to Cloud Run
- [ ] Step 10: Frontend built locally
- [ ] Step 11: Frontend deployed to Firebase Hosting
- [ ] Step 12: Frontend GraphQL URL updated to Cloud Run
- [ ] Step 13: App tested in browser

For private Cloud SQL access from Cloud Run, prefer Serverless VPC Connector + Cloud SQL Auth Proxy or use a private IP connection.

Optional: Use Secret Manager and set secrets on Cloud Run (example):

```bash
gcloud secrets create JWT_SECRET --replication-policy="automatic"
echo -n "supersecret" | gcloud secrets versions add JWT_SECRET --data-file=-
# Then deploy using --set-secrets JWT_SECRET=projects/<PROJECT_ID>/secrets/JWT_SECRET:latest
```

If you want, I can generate a `deploy_gcp.sh` script that automates the build/push/deploy steps and demonstrates using Secret Manager and Cloud SQL setup. Replace placeholder values before running scripts.

---

File location: `GCP_SERVERLESS.md` in the project root (monolith-app).

Final clear steps (quick checklist)
1) Login and set project:
  - `gcloud auth login`
  - `gcloud config set project <PROJECT_ID>`
  - `gcloud config set run/region us-central1`
2) Enable APIs:
  - `gcloud services enable run.googleapis.com containerregistry.googleapis.com secretmanager.googleapis.com`
3) Build + push backend image:
  - `cd monolith-app/backend`
  - `docker build -t gcr.io/<PROJECT_ID>/monolith-backend:latest .`
  - `docker push gcr.io/<PROJECT_ID>/monolith-backend:latest`
4) Deploy backend to Cloud Run (set env vars):
  - `gcloud run deploy monolith-backend --image gcr.io/<PROJECT_ID>/monolith-backend:latest --platform managed --region us-central1 --allow-unauthenticated --set-env-vars DB_HOST=<cloud-sql-host>,DB_USER=<user>,DB_PASSWORD=<password>,KAFKA_BROKER=<broker>,JWT_SECRET=<secret>`
5) Build + deploy frontend (Firebase Hosting):
  - `cd monolith-app/frontend`
  - `npm run build`
  - `firebase deploy --only hosting`
6) Update `src/apollo/client.js` with the Cloud Run URL and redeploy frontend if needed.
7) Open the Firebase Hosting URL and verify the app loads and GraphQL calls succeed.
--------------------------------------------------------------

For your serverless deployment (what I recommend)

Since you are:
- Using serverless
- Pushing code to GitHub
- Want auto deploy
- Care about cost & security

Recommended setup
1) Backend: Cloud Run (serverless containers)
2) Frontend: Firebase Hosting
3) CI/CD: GitHub Actions (auto deploy on push)
4) Secrets: GCP Secret Manager (no secrets in GitHub)

Why this fits your requirements
- Serverless: Cloud Run scales to zero and bills only for usage.
- Auto deploy: GitHub Actions can build and deploy on every push.
- Cost: Free tier for small apps on Cloud Run + Firebase Hosting.
- Security: Secrets stay in GCP Secret Manager; no plaintext `.env` in repo.

Minimal auto‑deploy flow (high level)
1) Push code to GitHub.
2) GitHub Actions builds backend Docker image and pushes to GCR/Artifact Registry.
3) GitHub Actions deploys Cloud Run service.
4) GitHub Actions builds frontend and deploys to Firebase Hosting.

If you want, I can create a GitHub Actions workflow file for this and add it to the repo.

Ultra‑clear steps (beginner friendly)
Follow these steps exactly in order. If you get stuck, tell me the step number.

Step A — Make sure project is selected in the GCP Console
1) Open https://console.cloud.google.com/
2) At the top-left, click the project dropdown.
3) Select your project (example: `reactnodegqlkafka`).

Step B — Enable billing for the project
1) Open **Billing** in the left menu.
2) Click **My projects**.
3) Find your project and confirm **Billing enabled**.

Step C — Login in terminal (you already did this)
1) Open your terminal (PowerShell or Google Cloud SDK Shell).
2) Run:

```bash
gcloud auth login --no-launch-browser
```

Step D — Set project + region in terminal
1) Run:

```bash
gcloud config set project <PROJECT_ID>
gcloud config set run/region us-central1
```

Step E — Enable APIs (required once)
1) Run:

```bash
gcloud services enable run.googleapis.com containerregistry.googleapis.com secretmanager.googleapis.com
```

Step F — Build backend Docker image (local)
1) Open terminal in your project root.
2) Run:

```bash
cd monolith-app/backend
docker build -t gcr.io/<PROJECT_ID>/monolith-backend:latest .
 ex: docker build -t gcr.io/reactnodegqlkafka/monolith-backend:latest .
```

Step G — Push backend image to GCP
1) Run:

```bash
docker push gcr.io/<PROJECT_ID>/monolith-backend:latest
```

Step H — Deploy backend to Cloud Run
1) Run:

```bash
gcloud run deploy monolith-backend \
  --image gcr.io/<PROJECT_ID>/monolith-backend:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars DB_HOST=<cloud-sql-host>,DB_USER=<user>,DB_PASSWORD=<password>,KAFKA_BROKER=<broker>,JWT_SECRET=<secret>
```

Step I — Build frontend
1) Run:

```bash
cd ../frontend
npm run build
```

Step J — Deploy frontend to Firebase Hosting
1) Run:

```bash
firebase login
firebase init hosting
firebase deploy --only hosting
```

Step K — Update frontend GraphQL URL
1) Open `frontend/src/apollo/client.js`.
2) Replace the URL with your Cloud Run URL:

```javascript
const httpLink = createHttpLink({ uri: 'https://<CLOUD_RUN_URL>/graphql' });
```

3) Rebuild + redeploy frontend:

```bash
npm run build
firebase deploy --only hosting
```

If you want, tell me your current step (A–K) and I will guide you to the next one.


