# SaveBite — Local Surplus Food Redistribution

SaveBite is a static, login-free local surplus food redistribution web application built with **plain HTML, CSS, and vanilla JavaScript** (`index.html`, `vendor.html`, `style.css`, and `script.js`) using `localStorage` for client-side persistence and real-time cross-tab sync.

## Features

### 1. Live KPI Header & Auth-Free Persistence
- **Role Switcher**: Switch seamlessly between **Consumer Feed**, **Vendor Portal**, and **My Orders**.
- **Auth-Free Device Identity**: Automatically generates and persists a `SB-USER-XXXX` device ID in `localStorage` (up to **5** active unpaid/uncollected reservations at a time).
- **Live Operations Metrics**:
  - **Sell-Through Rate (%)**: Percentage of listed surplus bags collected.
  - **Avg Time-to-List (s)**: Average vendor listing submission speed.
  - **Repeat Usage (%)**: Share of consumers with more than 2 collected orders, updating live upon pickup verification.
  - **Meals Rescued**: Total collected surplus bags.
  - **Active Bag Cap**: Live tracker (`0 / 5`).

### 2. Consumer Feed, Hamburger Filter Drawer & Live GPS
- **Hamburger Filter Menu**: Slide-over drawer with live summary pills for active filters.
- **GPS-Aware Pickup Radius (1–10 km)**: Uses `navigator.geolocation` and Haversine distance calculations to dynamically update food service distances and detect your city (falling back smoothly to preset coordinates if location access is blocked).
- **Dietary, Category & Sorting**: Filter by `All` / `Veg` / `Non-Veg` (with Indian Veg/Non-Veg markers) and `All` / `Bakery` / `Full Meals`, and sort by `Nearest Distance` or `Closing Soonest`.
- **5-Minute Inventory Lock**: Clicking **Reserve Bag** immediately decrements available stock by 1 and opens a checkout modal with a live `05:00` countdown. Cancelling, closing, or letting the timer expire automatically returns the unit to available stock.

### 3. My Orders & Digital Pickup Passes
- **4-Digit Pickup PIN & Visual QR Pass**: Confirmed reservations generate a booking card with a unique 4-digit Pickup PIN, a deterministic SVG QR-style pass, and a 1-click **Copy PIN** button.
- **Savings & Status Filters**: Displays total bags rescued, total `₹` saved, and status filter chips (`All Passes`, `Ready / Pending`, `Collected`).

### 4. Vendor Portal & Auto-Expiration
- **Store Access & Registration**: Switch between stores using their 4-digit Admin PIN (default demo store PIN: `1234` — *Swaroop Nagar Artisan Bakery*) or register a new food store with a custom 4-digit PIN.
- **30-Second Quick List**: One-click presets (*Bakery Assortment*, *Evening Meal Box*, *Cafe Snacks*), quantity stepper, Veg/Non-Veg toggle, live `% OFF` preview, pickup cutoff windows (`30 mins`, `60 mins`, and `Simulate Expiry (10 sec)`), and a live stopwatch measuring submission speed.
- **PIN Order Verification**: Enter a customer's 4-digit Pickup PIN to mark their order `Collected` and update live KPIs.
- **1-Second Expiration Cutoff**: Automatically updates live countdowns and expires/hides listings once their pickup window closes.

### 5. Role-Based Login Screen & Guest Reserve Gate
- **Login Entry (`index.html`)**: Opens on a Customer / Vendor login screen with Email/Password Sign In, Create Account, Google OAuth (via Supabase), and a **Skip Sign In & Browse Surplus** option.
- **Guest Reserve Gate**: Browsing as a guest allows full access to GPS distances and filters on `consumer.html`, while clicking **Reserve Bag** prompts Sign In before locking inventory.
- **Supabase Auth + Postgres Sync**: Connects automatically via `supabase-config.js` to Supabase Auth (Email/Password & Google OAuth) and Supabase Postgres (`savebite_vendors`, `savebite_listings`, `savebite_reservations`) with Realtime updates, falling back smoothly to local session/storage mode if keys aren't set yet.

## Project Structure

```text
.
├── index.html          # Role-Based Login Screen (Customer / Vendor Sign In, Create Account, Skip Sign In)
├── consumer.html       # Consumer Portal (Surplus Feed, Hamburger Filter Drawer, Checkout Modal & My Orders)
├── vendor.html         # Vendor Portal (Storefront Command, 30s Quick List, PIN Verification & Listings)
├── style.css           # Eco-marketplace styling, login layout, responsive portals, card banners & modals
├── supabase-config.js  # Supabase Project URL and public anon key
├── supabase-schema.sql # Postgres tables, RLS policies, and Realtime publication for Supabase
├── auth.js             # Auth controller (Supabase + local session fallback, guest mode & reserve gate)
├── script.js           # Supabase Postgres + localStorage sync, GPS distances, timers, QR SVG & Realtime
└── README.md           # Project documentation
```

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run [`supabase-schema.sql`](supabase-schema.sql) to create `savebite_vendors`, `savebite_listings`, and `savebite_reservations` with Realtime enabled.
3. In **Project Settings → API**, copy your **Project URL** and **anon public key** into `supabase-config.js`.
4. Under **Authentication → Providers**, Email is enabled by default (you can also enable **Google** and add your site URL to **Authentication → URL Configuration**).

## Running Locally

No build step or server installation is required:

1. Clone the repository:
   ```bash
   git clone https://github.com/acodes189-png/SaveBite-Prototype.git
   ```
2. Open `index.html` to start on the **Login Screen**, choose **Customer** or **Vendor**, or click **Skip Sign In & Browse Surplus** to explore `consumer.html`.
