# Technical Architecture Description

## Runtime

CampusConnect is a static HTML/CSS/vanilla JavaScript application hosted on Vercel. Firebase Authentication provides email/password and Google login; Cloud Firestore stores user profiles and reports. No separate web server or MySQL database is used.

## Main data flow

`Browser -> Firebase Auth -> Firestore SDK -> Firestore Rules -> Firestore`

The browser renders pages, searches loaded reports with a Map and Trie, and scores possible matches. Firestore Rules require authentication for report creation, limit report resolution to its owner, and keep contact details private. Optional images are resized and compressed in the browser and stored separately in Firestore, not Firebase Storage.

## Limits

Firestore's free quota and 1 MiB document limit are finite. Image uploads are optional and capped at one compressed photo per report. Check Firebase usage before collecting real or high-volume data.
