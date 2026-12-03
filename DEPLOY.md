# Deploying CareerOS to Google Cloud Run

One container serves both the React UI and the Spring Boot API.

```bash
gcloud config set project YOUR_PROJECT_ID
gcloud run deploy careeros \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_KEY,CORS_ALLOWED_ORIGIN=*
```
Without `GEMINI_API_KEY` the app runs on curated demo recommendations.
Verify: open the service URL, and `GET <url>/api/health`.
