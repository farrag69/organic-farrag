# Firebase Setup Requirements

To enable Push Notifications (FCM) in the Organic project, you must provide your own Firebase credentials.

## 1. Project Configuration
Update the following values in **both** `src/firebase.js` and `public/firebase-messaging-sw.js`:

| Key | Description |
|-----|-------------|
| `apiKey` | Your Firebase Web API Key |
| `authDomain` | `your-project-id.firebaseapp.com` |
| `projectId` | Your Unique Project ID |
| `storageBucket` | `your-project-id.appspot.com` |
| `messagingSenderId` | A numeric ID for your project |
| `appId` | Your unique Web App ID |

## 2. VAPID Key (Web Push Certificate)
Update this value in `src/firebase.js` inside the `requestForToken` function:

| Key | Description |
|-----|-------------|
| `vapidKey` | The long public key from Firebase Console -> Cloud Messaging -> Web Push certificates |

## 3. Where to find these in Firebase Console?
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Click the **Project Settings** (gear icon).
3. **For Config**: Go to **General** tab, scroll to **Your apps**, and select **Config** under the Firebase SDK snippet.
4. **For VAPID Key**: Go to **Cloud Messaging** tab, scroll to **Web configuration**, and find **Web Push certificates**.

---
*Note: After updating these files, you may need to clear your browser cache and unregister existing service workers to see the changes.*
