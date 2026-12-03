# Deployment

The frontend is a static site and deploys to Vercel from the repository's `frontend/` directory. Choose **Other**, use a blank build command, and serve the directory as-is.

Before sharing the site, enable the Firebase Authentication providers, authorize the exact Vercel domain, create Firestore, and publish `firestore.rules`. Firebase Spark includes a limited no-cost Firestore quota; monitor reads, writes, storage, and egress. Do not enable Cloud Storage for Firebase for this no-budget deployment.
