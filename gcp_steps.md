I created google Account then open console https://console.cloud.google.com/
1. create project
2. Enable billing
3. install Google Cloud SDK  
    Install Google Cloud SDK (gcloud):
       - Download and run the installer from: https://cloud.google.com/sdk/docs/install
       - During install, allow it to update your PATH.
    after install check version : gcloud --version
4. Authenticate with Google Cloud:
    1) Use browser-based login manually:
      - Run: `gcloud auth login --no-launch-browser`
      - Copy the URL shown in the terminal into your browser, sign in, and paste the code back.
    2) Use service account key file:
      - Create a service account in the Google Cloud Console. 
5. After a successful login (next step)
    - Set your project and region, then enable APIs (Step 2):

    ```bash
    1. gcloud config set project <PROJECT_ID>
        ex gcloud config set project gcloud config set project reactnodegqlkafka
    2. gcloud config set run/region us-central1
        gcloud services enable run.googleapis.com containerregistry.googleapis.com secretmanager.googleapis.com
    ```
# 5. Set the project:
#     gcloud config set project [PROJECT_ID]
# 6. Create a Pub/Sub topic:
#     gcloud pubsub topics create [TOPIC_NAME]
# 7. Create a Pub/Sub subscription:
#     gcloud pubsub subscriptions create [SUBSCRIPTION_NAME] --topic=[TOPIC_NAME]
# 8. Publish a message to the topic:
#     gcloud pubsub topics publish [TOPIC_NAME] --message="Hello, Pub/Sub"
# 9. Pull messages from the subscription:
#     gcloud pubsub subscriptions pull [SUBSCRIPTION_NAME] --auto-ack


