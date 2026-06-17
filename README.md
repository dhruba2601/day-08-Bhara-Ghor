# Bhara Ghor (ভাড়া ঘৰ) 🏠

### **Zero Brokerage Room Finder Map Platform for Assam**
A map-first, 100% direct owner-to-tenant rental discovery platform designed for regional needs across Assam. Find verified rooms, PGs, and flatshares across major cities (Guwahati, Dibrugarh, Tezpur, Jorhat, Silchar, etc.) with no middleman brokerage.

🌐 **Live Website:** [https://bharaghor-e806a.web.app](https://bharaghor-e806a.web.app)

---

## 📸 Screenshots

| Landing Page (Desktop) | Interactive Search Map (Desktop) |
|---|---|
| ![Landing Page](./screenshots/landing_page_desktop.png) | ![Search View](./screenshots/search_page_desktop.png) |

| Mobile Map View | Mobile Sidebar Menu |
|---|---|
| ![Mobile Search](./screenshots/mobile_map_view.png) | ![Mobile Navigation](./screenshots/mobile_menu.png) |

---

## ⚡ Core Features

* **Zero Brokerage & Zero Fees:** Direct landlord contact. Charging commission of any kind results in immediate, permanent bans.
* **Map-First Search UI:** Clickable price tags rendered directly on a responsive map canvas (powered by Leaflet.js).
* **Gated Contacts:** Owner phone numbers and direct WhatsApp links are locked behind Google Sign-In to block spam/harvesting bots.
* **Multi-Layered Anti-Broker Defense:**
  * **2-Listing Cap:** Limits standard owner accounts to two active room listings.
  * **Crowdsourced Flags:** Tenets can report commission chargers via the **"Report Broker"** button.
  * **Auto-Quarantine:** Listings with 2 unique flags are hidden from searches and maps automatically.
* **Admin Controls Portal:** Review listing credentials and manually verify properties to award the green `✓ Verified Owner` badge.

---

## 🛠️ Technology Stack

* **Frontend:** HTML5, Vanilla JavaScript (Single Page Application hash router), CSS3 Variables & Animations.
* **Mapping Engine:** [Leaflet.js](https://leafletjs.com/) with Custom DivIcon overlays.
* **Database & Auth:** Firebase Web SDK, Cloud Firestore database, Firebase Authentication (Google OAuth).
* **Image Hosting:** ImgBB REST API integration for dynamic image uploads.
* **Icons:** FontAwesome v6.

---

## 🚀 Local Setup & Development

To run the application locally, you just need a standard browser-sync or local static file server.

1. **Clone the Repository:**
   ```bash
   git clone <your-repository-url>
   cd "Bhara Ghor"
   ```

2. **Install dependencies (Browser-Sync):**
   ```bash
   npm install
   ```

3. **Run Dev Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the app.

---

## 📦 Deployment to Firebase Hosting

To deploy updates to production:

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login and Deploy:**
   ```bash
   firebase login
   firebase deploy
   ```

---

## 📜 License
This project is licensed under the ISC License. Created for the community of Assam.
