# Turn on login (about 10 minutes)

The login pages need a free Firebase project. Until you finish this, the rest of the site works normally and the login pages show a setup notice.

## 1. Create the project
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. Click **Create a project**, name it (for example `athens-global-prime`), and you can turn Google Analytics off.

## 2. Turn on the two services
- **Authentication:** Build > Authentication > Get started > Sign-in method > **Email/Password** > Enable > Save.
- **Database:** Build > Firestore Database > Create database. Pick a location near your customers, then **Start in production mode**.

## 3. Connect the website
1. Project settings (gear icon) > General > "Your apps" > click the web icon `</>`.
2. Give it a nickname and click Register app. You'll see a `firebaseConfig` block.
3. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `js/firebase-config.js`.

## 4. Add the security rules (important)
1. Firestore Database > **Rules** tab.
2. Replace everything with the contents of `firestore.rules` from this project, then click **Publish**.

## 5. Allow your website address
Authentication > Settings > **Authorized domains** > Add domain: `ivanmanana1.github.io`
(and your own domain later, if you connect one). `localhost` is already allowed for testing.

## 6. Make yourself the admin
1. Open your site, go to `login.html`, and create your own account.
2. In Firebase: Authentication > Users. Copy your **User UID**.
3. Firestore Database > Start collection > Collection ID: `admins` > Document ID: paste your UID > add any field (for example `role` = `admin`) > Save.
4. Log in again. Your account page will now show an **Admin** link to `admin.html`.

To add staff later, repeat step 6 for each person.

## Testing on your computer
Use VS Code's Live Server extension. Opening `index.html` by double-clicking won't load the login scripts.

## Then publish
Upload the new and changed files to GitHub (see the file list in the chat message).

## Good to know
- The Firebase config is public by design. What protects your data is `firestore.rules`, so don't skip step 4.
- Anyone can send an enquiry, which is normal for a contact form. If you get spam, ask me to add Firebase App Check.
- Update `policies.html` (privacy policy) to say you store names, emails and enquiries, and have a lawyer review it.
- Firebase's free plan is generous for a small business. Check current limits on their pricing page.
