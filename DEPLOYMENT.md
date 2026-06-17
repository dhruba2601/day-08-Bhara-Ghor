# BharaGhor Firebase Backend Deployment Guide

This guide outlines the step-by-step process to set up your Firebase project, link Google Sign-In, configure your security rules, and run or deploy the application.

## Step 1: Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project**, name it `BharaGhor`, and click **Continue**.
3. Choose whether to enable Google Analytics (optional) and click **Create project**.

---

## Step 2: Register your Web App & Copy Configuration
1. In your project dashboard, click the **Web icon** (`</>`) to register a new web app.
2. Enter `BharaGhor` as the App nickname.
3. Click **Register app**.
4. Firebase will display your `firebaseConfig` credentials object. Copy the values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
5. Open [data.js](file:///d:/PROJECT/8/Bhara%20Ghor/data.js) and replace the placeholders in `firebaseConfig` (lines 41-48) with your copied credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_FIREBASE_API_KEY",
     authDomain: "YOUR_FIREBASE_AUTH_DOMAIN",
     projectId: "YOUR_FIREBASE_PROJECT_ID",
     storageBucket: "YOUR_FIREBASE_STORAGE_BUCKET",
     messagingSenderId: "YOUR_FIREBASE_MESSAGING_SENDER_ID",
     appId: "YOUR_FIREBASE_APP_ID"
   };
   ```

---

## Step 3: Enable Firebase Authentication (with Google Sign-In)
1. In the Firebase left sidebar, click **Build** > **Authentication**, then click **Get started**.
2. Under the **Sign-in method** tab, click **Add new provider** and select **Google**.
3. Click the toggle to **Enable** Google.
4. Set the **Project support email** to your administrator email.
5. In the **Web SDK configuration** section:
   - Under **Web client ID**, paste your existing Google Client ID:
     `1026262999148-66ha22odfm0j6iaprr5ld18muthue4f2.apps.googleusercontent.com`
   - Under **Web client secret**, paste the corresponding client secret from your Google Cloud Console credential list (if required).
6. Click **Save**.

---

## Step 4: Provision Cloud Firestore
1. In the left sidebar, click **Build** > **Firestore Database**, then click **Create database**.
2. Set your **Database location** (e.g., nearest to your primary users, such as `asia-south1` for India/Assam).
3. Select **Start in production mode** or **Start in test mode** (we will configure custom rules in the next step anyway). Click **Create**.
4. Copy the contents of the local [firestore.rules](file:///d:/PROJECT/8/Bhara%20Ghor/firestore.rules) file.
5. In the Firebase console under Firestore Database, click the **Rules** tab, paste the rules, and click **Publish**.

---

## Step 5: Provision Cloud Storage
1. In the left sidebar, click **Build** > **Storage**, then click **Get started**.
2. Click **Next** to accept the default security rules, select your bucket location (matches Firestore), and click **Done**.
3. Copy the contents of the local [storage.rules](file:///d:/PROJECT/8/Bhara%20Ghor/storage.rules) file.
4. In the Firebase console under Storage, click the **Rules** tab, paste the rules, and click **Publish**.

---

## Step 6: Test Locally
1. Run the local dev server:
   ```bash
   npm run dev
   ```
2. Open the page in your browser (typically `http://localhost:3000` or whatever address BrowserSync outputs).
3. Try logging in with Google. Select a role ("Seeker" or "Owner").
4. Try creating a room listing as an Owner and uploading an image. Confirm it works and propagates instantly to the map and listing feed.

---

## Step 7: Deploying the Application (Production)
You can deploy your vanilla single-page application easily using **Firebase Hosting**:
1. Install the Firebase CLI globally:
   ```bash
   npm install -g firebase-tools
   ```
2. Log in to your Google Account from your CLI:
   ```bash
   firebase login
   ```
3. Initialize hosting in your project root:
   ```bash
   firebase init
   ```
   - Select **Firestore**, **Storage**, and **Hosting**.
   - Select **Use an existing project** and select your project.
   - For Firestore and Storage rules files, accept the default names (`firestore.rules` and `storage.rules`), which will bind to the rules files we created.
   - For the public directory, enter `.` (since `index.html` is in the root).
   - Configure as a single-page app? Select **Yes**.
   - Set up automatic builds and deploys with GitHub? Select **No** (unless you want GitHub actions).
   - Overwrite index.html? Select **No** (crucial!).
4. Deploy the application:
   ```bash
   firebase deploy
   ```
5. Firebase will output a Hosting URL (e.g., `https://your-project-id.web.app`). Open it to verify!
