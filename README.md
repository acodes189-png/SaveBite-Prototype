# SaveBite — Local Surplus Food Redistribution

SaveBite is a static, login-free local surplus food redistribution web application built with **plain HTML, CSS, and vanilla JavaScript** (`index.html`, `style.css`, and `script.js`) using `localStorage` for client-side persistence.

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

## Project Structure

```text
.
├── index.html   # App layout, header KPI strip, hamburger filter drawer, portals & modal
├── style.css    # Eco-marketplace styling, responsive layout, card banners & ticket passes
├── script.js    # localStorage state, GPS distance calculation, timers, QR SVG & workflows
└── README.md    # Project documentation
```

## Running Locally

No build step or server installation is required:

1. Clone the repository:
   ```bash
   git clone https://github.com/acodes189-png/SaveBite-Prototype.git
   ```
2. Open `index.html` directly in any modern browser (or serve the folder with any static HTTP server if you want `navigator.geolocation` permissions on `localhost`).
