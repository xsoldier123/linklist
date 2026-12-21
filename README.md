# Link List (Vite + React + Tailwind + Firebase)

## 1. Firebase setup (console.firebase.google.com)
1. Create a project, add a **Web app**, and keep the config values.
2. Authentication > Sign-in method: enable **Email/Password** and **Google**.
3. Authentication > Users > **Add user** (your admin email and password).
4. Authentication > Settings > Authorized domains: add `localhost`.
5. Firestore Database > Create database > **Rules**: paste `firestore.rules`, then Publish.
   If this project already has rules for other apps, add only the `match /linklist/data` block.

## 2. Run in Termux
    termux-setup-storage
    pkg install nodejs-lts unzip nano
    cd ~ && unzip ~/storage/downloads/linklist.zip && cd linklist
    cp .env.example .env && nano .env
    npm install
    npm run dev

Open http://localhost:5173. Keep the project in `~`, not `/sdcard` (npm install fails there).

## 3. Make yourself admin
1. Open `/admin`, sign in, and copy the UID shown.
2. Firestore: start collection `linklist` > document ID `data` > start collection `admins`
   > document ID = your UID > add field `role` = `admin`.
3. Reload `/admin`.

If password login stops working after using Google with the same email, tap "Forgot password?".

## 4. Deploy on Vercel
1. Push to GitHub (`.env` is not uploaded).
2. Import the repo in Vercel and add the same `VITE_*` environment variables.
3. Add your `something.vercel.app` domain to Firebase Authorized domains.

## Data layout
    linklist/data/categories/{id}   name
    linklist/data/links/{id}        title, url, categoryId, tags[], createdAt
    linklist/data/admins/{uid}      role
