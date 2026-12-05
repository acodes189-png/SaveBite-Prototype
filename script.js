(() => {
  "use strict";

  const STORAGE_KEY_STATE = "savebite_state_v2";
  const STORAGE_KEY_DEVICE = "savebite_device_id";
  const STORAGE_KEY_GPS = "savebite_gps_v1";
  const LOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutes
  const MAX_ACTIVE_RESERVATIONS = 5;
  const MAX_RADIUS_KM = 10.0;
  const PRESET_ORIGIN = { lat: 26.479, lng: 80.313 };
  const PRESET_VENDOR_COORDS = {
    "v-swaroop": { lat: 26.4816, lng: 80.3158, presetDistanceKm: 0.4, localZone: "Artisan Bakery Hub", presetArea: "Swaroop Nagar, Kanpur" },
    "v-campus": { lat: 26.4884, lng: 80.3092, presetDistanceKm: 1.1, localZone: "University Campus Gate", presetArea: "Kalyanpur / IIT Gate, Kanpur" },
    "v-civillines": { lat: 26.4732, lng: 80.3352, presetDistanceKm: 2.3, localZone: "Central Bistro Avenue", presetArea: "Civil Lines, Kanpur" },
    "v-kakadeo": { lat: 26.4718, lng: 80.2788, presetDistanceKm: 3.5, localZone: "Express Tiffin Hub", presetArea: "Kakadeo Coaching Hub, Kanpur" },
    "v-greenleaf": { lat: 26.4946, lng: 80.3514, presetDistanceKm: 4.2, localZone: "Green Leaf Corner", presetArea: "Tilak Nagar, Kanpur" },
  };
  const KNOWN_CITIES = [
    { name: "Mumbai", lat: 19.076, lng: 72.8777, radiusKm: 45 },
    { name: "Navi Mumbai", lat: 19.033, lng: 73.0297, radiusKm: 25 },
    { name: "Thane", lat: 19.2183, lng: 72.9781, radiusKm: 22 },
    { name: "Pune", lat: 18.5204, lng: 73.8567, radiusKm: 35 },
    { name: "New Delhi", lat: 28.6139, lng: 77.209, radiusKm: 40 },
    { name: "Noida", lat: 28.5355, lng: 77.391, radiusKm: 25 },
    { name: "Gurugram", lat: 28.4595, lng: 77.0266, radiusKm: 25 },
    { name: "Bengaluru", lat: 12.9716, lng: 77.5946, radiusKm: 40 },
    { name: "Hyderabad", lat: 17.385, lng: 78.4867, radiusKm: 40 },
    { name: "Chennai", lat: 13.0827, lng: 80.2707, radiusKm: 35 },
    { name: "Kolkata", lat: 22.5726, lng: 88.3639, radiusKm: 35 },
    { name: "Ahmedabad", lat: 23.0225, lng: 72.5714, radiusKm: 35 },
    { name: "Jaipur", lat: 26.9124, lng: 75.7873, radiusKm: 30 },
    { name: "Lucknow", lat: 26.8467, lng: 80.9462, radiusKm: 30 },
    { name: "Kanpur", lat: 26.4499, lng: 80.3319, radiusKm: 30 },
    { name: "Chandigarh", lat: 30.7333, lng: 76.7794, radiusKm: 25 },
    { name: "Indore", lat: 22.7196, lng: 75.8577, radiusKm: 25 },
    { name: "Surat", lat: 21.1702, lng: 72.8311, radiusKm: 25 },
    { name: "Kochi", lat: 9.9312, lng: 76.2673, radiusKm: 25 },
    { name: "Goa", lat: 15.2993, lng: 74.124, radiusKm: 45 },
    { name: "London", lat: 51.5072, lng: -0.1276, radiusKm: 40 },
    { name: "New York", lat: 40.7128, lng: -74.006, radiusKm: 45 },
    { name: "San Francisco", lat: 37.7749, lng: -122.4194, radiusKm: 35 },
    { name: "Singapore", lat: 1.3521, lng: 103.8198, radiusKm: 30 },
    { name: "Dubai", lat: 25.2048, lng: 55.2708, radiusKm: 40 },
  ];

  // ==================== INITIAL FOOD SERVICES ====================
  function buildSeedState() {
    const now = Date.now();
    const min = 60 * 1000;

    const vendors = [
      {
        id: "v-swaroop",
        name: "Swaroop Nagar Artisan Bakery",
        area: "Swaroop Nagar, Kanpur",
        localZone: "Artisan Bakery Hub",
        distanceKm: 0.4,
        presetDistanceKm: 0.4,
        lat: 26.4816,
        lng: 80.3158,
        isSeeded: true,
        categoryFocus: "Bakery",
        adminPin: "1234",
      },
      {
        id: "v-campus",
        name: "Campus Corner Meals",
        area: "Kalyanpur / IIT Gate, Kanpur",
        localZone: "University Campus Gate",
        distanceKm: 1.1,
        presetDistanceKm: 1.1,
        lat: 26.4884,
        lng: 80.3092,
        isSeeded: true,
        categoryFocus: "Full Meals",
        adminPin: "2234",
      },
      {
        id: "v-civillines",
        name: "Civil Lines Bistro",
        area: "Civil Lines, Kanpur",
        localZone: "Central Bistro Avenue",
        distanceKm: 2.3,
        presetDistanceKm: 2.3,
        lat: 26.4732,
        lng: 80.3352,
        isSeeded: true,
        categoryFocus: "Full Meals",
        adminPin: "3345",
      },
      {
        id: "v-kakadeo",
        name: "Kakadeo Tiffin Express",
        area: "Kakadeo Coaching Hub, Kanpur",
        localZone: "Express Tiffin Hub",
        distanceKm: 3.5,
        presetDistanceKm: 3.5,
        lat: 26.4718,
        lng: 80.2788,
        isSeeded: true,
        categoryFocus: "Full Meals",
        adminPin: "4456",
      },
      {
        id: "v-greenleaf",
        name: "Green Leaf Cafe",
        area: "Tilak Nagar, Kanpur",
        localZone: "Green Leaf Corner",
        distanceKm: 4.2,
        presetDistanceKm: 4.2,
        lat: 26.4946,
        lng: 80.3514,
        isSeeded: true,
        categoryFocus: "Bakery",
        adminPin: "5567",
      },
    ];

    const listings = [
      {
        id: "l-101",
        vendorId: "v-swaroop",
        title: "Artisan Croissant & Sourdough Surprise Bag",
        category: "Bakery",
        dietary: "Veg",
        originalPrice: 280,
        discountedPrice: 99,
        stock: 4,
        initialStock: 4,
        createdAt: now - 15 * min,
        expiresAt: now + 26 * min,
        listTimeSec: 16.4,
        status: "active",
      },
      {
        id: "l-102",
        vendorId: "v-campus",
        title: "Student Special Dal Makhani & Paneer Thali",
        category: "Full Meals",
        dietary: "Veg",
        originalPrice: 180,
        discountedPrice: 75,
        stock: 5,
        initialStock: 5,
        createdAt: now - 12 * min,
        expiresAt: now + 18 * min,
        listTimeSec: 12.8,
        status: "active",
      },
      {
        id: "l-103",
        vendorId: "v-civillines",
        title: "Herb Grilled Chicken & Steamed Rice Box",
        category: "Full Meals",
        dietary: "Non-Veg",
        originalPrice: 360,
        discountedPrice: 140,
        stock: 3,
        initialStock: 3,
        createdAt: now - 8 * min,
        expiresAt: now + 44 * min,
        listTimeSec: 19.2,
        status: "active",
      },
      {
        id: "l-104",
        vendorId: "v-kakadeo",
        title: "Homestyle Butter Chicken & Tandoori Roti Tiffin",
        category: "Full Meals",
        dietary: "Non-Veg",
        originalPrice: 240,
        discountedPrice: 95,
        stock: 4,
        initialStock: 4,
        createdAt: now - 10 * min,
        expiresAt: now + 34 * min,
        listTimeSec: 11.5,
        status: "active",
      },
      {
        id: "l-105",
        vendorId: "v-greenleaf",
        title: "Avocado Toast & Blueberry Muffin Cafe Bag",
        category: "Bakery",
        dietary: "Veg",
        originalPrice: 300,
        discountedPrice: 90,
        stock: 2,
        initialStock: 2,
        createdAt: now - 18 * min,
        expiresAt: now + 12 * min,
        listTimeSec: 14.1,
        status: "active",
      },
    ];

    const reservations = [];

    return {
      vendors,
      listings,
      reservations,
      activeVendorId: "v-swaroop",
    };
  }

  // ==================== DEVICE ID & STORAGE ====================
  function getOrCreateDeviceId() {
    let deviceId = localStorage.getItem(STORAGE_KEY_DEVICE);
    if (!deviceId || !/^SB-USER-\d{4}$/.test(deviceId)) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      deviceId = `SB-USER-${rand}`;
      localStorage.setItem(STORAGE_KEY_DEVICE, deviceId);
    }
    return deviceId;
  }

  function hydrateVendorCoords(loadedState) {
    loadedState.vendors.forEach((v, idx) => {
      const preset = PRESET_VENDOR_COORDS[v.id];
      if (typeof v.isSeeded !== "boolean") {
        v.isSeeded = Boolean(preset);
      }
      if (!v.localZone && preset) {
        v.localZone = preset.localZone;
      }
      if (typeof v.presetDistanceKm !== "number") {
        v.presetDistanceKm = preset ? preset.presetDistanceKm : v.distanceKm;
      }
      if (typeof v.lat !== "number" || typeof v.lng !== "number") {
        if (preset) {
          v.lat = preset.lat;
          v.lng = preset.lng;
        } else {
          const coords = synthesizeCoordsAtDistance(v.presetDistanceKm || 1.5, idx);
          v.lat = coords.lat;
          v.lng = coords.lng;
        }
      }
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATE);
      if (!raw) {
        const seeded = buildSeedState();
        saveState(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        !Array.isArray(parsed.vendors) ||
        !Array.isArray(parsed.listings) ||
        !Array.isArray(parsed.reservations)
      ) {
        const seeded = buildSeedState();
        saveState(seeded);
        return seeded;
      }
      hydrateVendorCoords(parsed);
      return parsed;
    } catch {
      const seeded = buildSeedState();
      saveState(seeded);
      return seeded;
    }
  }

  let supaSyncTimer = null;
  let supaHydrating = false;

  function getSupaClient() {
    return window.SaveBiteAuth && typeof window.SaveBiteAuth.getClient === "function"
      ? window.SaveBiteAuth.getClient()
      : null;
  }

  function toVendorRow(v) {
    return {
      id: v.id,
      owner_uid: v.ownerUid || null,
      name: v.name,
      area: v.area,
      local_zone: v.localZone || null,
      distance_km: Number(v.distanceKm) || 1.0,
      preset_distance_km: Number(v.presetDistanceKm) || 1.0,
      lat: Number(v.lat),
      lng: Number(v.lng),
      is_seeded: v.isSeeded !== false,
      category_focus: v.categoryFocus || "Bakery & Meals",
      admin_pin: String(v.adminPin),
    };
  }

  function fromVendorRow(r) {
    return {
      id: r.id,
      ownerUid: r.owner_uid || undefined,
      name: r.name,
      area: r.area,
      localZone: r.local_zone || undefined,
      distanceKm: Number(r.distance_km),
      presetDistanceKm: Number(r.preset_distance_km),
      lat: Number(r.lat),
      lng: Number(r.lng),
      isSeeded: Boolean(r.is_seeded),
      categoryFocus: r.category_focus || "Bakery & Meals",
      adminPin: r.admin_pin,
    };
  }

  function toListingRow(l) {
    return {
      id: l.id,
      vendor_id: l.vendorId,
      title: l.title,
      category: l.category,
      dietary: l.dietary,
      original_price: Number(l.originalPrice),
      discounted_price: Number(l.discountedPrice),
      stock: Number(l.stock),
      initial_stock: Number(l.initialStock),
      created_at: Number(l.createdAt),
      expires_at: Number(l.expiresAt),
      list_time_sec: Number(l.listTimeSec) || 15.0,
      status: l.status || "active",
    };
  }

  function fromListingRow(r) {
    return {
      id: r.id,
      vendorId: r.vendor_id,
      title: r.title,
      category: r.category,
      dietary: r.dietary,
      originalPrice: Number(r.original_price),
      discountedPrice: Number(r.discounted_price),
      stock: Number(r.stock),
      initialStock: Number(r.initial_stock),
      createdAt: Number(r.created_at),
      expiresAt: Number(r.expires_at),
      listTimeSec: Number(r.list_time_sec),
      status: r.status,
    };
  }

  function toReservationRow(r) {
    const authUser =
      window.SaveBiteAuth && window.SaveBiteAuth.getCurrentUser
        ? window.SaveBiteAuth.getCurrentUser()
        : null;
    return {
      id: r.id,
      device_id: r.deviceId,
      user_uid: r.userUid || (authUser ? authUser.id : null),
      listing_id: r.listingId,
      vendor_id: r.vendorId,
      title: r.title,
      vendor_name: r.vendorName,
      area: r.area,
      category: r.category,
      dietary: r.dietary,
      original_price: Number(r.originalPrice),
      discounted_price: Number(r.discountedPrice),
      status: r.status,
      pickup_pin: r.pickupPin || null,
      created_at: Number(r.createdAt),
      paid_at: r.paidAt ? Number(r.paidAt) : null,
      collected_at: r.collectedAt ? Number(r.collectedAt) : null,
      lock_expires_at: Number(r.lockExpiresAt),
      pickup_expires_at: Number(r.pickupExpiresAt),
    };
  }

  function fromReservationRow(r) {
    return {
      id: r.id,
      deviceId: r.device_id,
      userUid: r.user_uid || undefined,
      listingId: r.listing_id,
      vendorId: r.vendor_id,
      title: r.title,
      vendorName: r.vendor_name,
      area: r.area,
      category: r.category,
      dietary: r.dietary,
      originalPrice: Number(r.original_price),
      discountedPrice: Number(r.discounted_price),
      status: r.status,
      pickupPin: r.pickup_pin || null,
      createdAt: Number(r.created_at),
      paidAt: r.paid_at ? Number(r.paid_at) : undefined,
      collectedAt: r.collected_at ? Number(r.collected_at) : undefined,
      lockExpiresAt: Number(r.lock_expires_at),
      pickupExpiresAt: Number(r.pickup_expires_at),
    };
  }

  function scheduleSupabaseSync(nextState) {
    const client = getSupaClient();
    if (!client || supaHydrating) return;

    if (supaSyncTimer) clearTimeout(supaSyncTimer);
    supaSyncTimer = setTimeout(async () => {
      try {
        if (nextState.vendors.length) {
          await client
            .from("savebite_vendors")
            .upsert(nextState.vendors.map(toVendorRow), { onConflict: "id" });
        }
        if (nextState.listings.length) {
          await client
            .from("savebite_listings")
            .upsert(nextState.listings.map(toListingRow), { onConflict: "id" });
        }
        if (nextState.reservations.length) {
          await client
            .from("savebite_reservations")
            .upsert(nextState.reservations.map(toReservationRow), { onConflict: "id" });
        }
      } catch {
        // Offline or schema not yet applied; localStorage remains intact
      }
    }, 120);
  }

  async function hydrateStateFromSupabase() {
    const client = getSupaClient();
    if (!client) return;

    try {
      const [vRes, lRes, rRes] = await Promise.all([
        client.from("savebite_vendors").select("*"),
        client.from("savebite_listings").select("*").order("created_at", { ascending: false }),
        client.from("savebite_reservations").select("*").order("created_at", { ascending: false }),
      ]);

      if (vRes.error || lRes.error || rRes.error) return;

      if (!vRes.data || vRes.data.length === 0) {
        // First run with fresh Supabase database: seed initial food services
        scheduleSupabaseSync(state);
        return;
      }

      supaHydrating = true;
      state = {
        vendors: vRes.data.map(fromVendorRow),
        listings: (lRes.data || []).map(fromListingRow),
        reservations: (rRes.data || []).map(fromReservationRow),
        activeVendorId: state.activeVendorId || vRes.data[0].id,
      };
      hydrateVendorCoords(state);

      // Re-apply active GPS distances if user already granted GPS
      if (gpsState.mode === "gps") {
        const distFromPreset = haversineKm(
          gpsState.lat,
          gpsState.lng,
          PRESET_ORIGIN.lat,
          PRESET_ORIGIN.lng
        );
        const localize = distFromPreset > 25;
        state.vendors.forEach((v) => {
          const tLat = v.isSeeded !== false && localize ? gpsState.lat + (v.lat - PRESET_ORIGIN.lat) : v.lat;
          const tLng = v.isSeeded !== false && localize ? gpsState.lng + (v.lng - PRESET_ORIGIN.lng) : v.lng;
          v.distanceKm = Math.max(0.1, haversineKm(gpsState.lat, gpsState.lng, tLat, tLng));
        });
      }

      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
      supaHydrating = false;

      sweepExpirations();
      applyCityLabels(gpsState.city);
      renderKpis();
      renderConsumerFeed();
      renderVendorPortal();
      renderOrders();
    } catch {
      supaHydrating = false;
    }
  }

  function subscribeSupabaseRealtime() {
    const client = getSupaClient();
    if (!client || typeof client.channel !== "function") return;

    client
      .channel("savebite-db-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "savebite_vendors" }, () => {
        hydrateStateFromSupabase();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "savebite_listings" }, () => {
        hydrateStateFromSupabase();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "savebite_reservations" }, () => {
        hydrateStateFromSupabase();
      })
      .subscribe();
  }

  function saveState(nextState) {
    localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(nextState));
    scheduleSupabaseSync(nextState);
  }

  // ==================== APP STATE ====================
  const guestDeviceId = getOrCreateDeviceId();
  let deviceId = guestDeviceId;
  let state = loadState();
  let activeTab = "consumer";
  let activeModalReservationId = null;

  // Consumer filters & GPS state
  const filters = {
    radiusKm: MAX_RADIUS_KM,
    dietary: "All",
    category: "All",
    sortBy: "distance",
  };

  let gpsState = loadGpsState();

  function loadGpsState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_GPS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.lat === "number" && typeof parsed.lng === "number") {
          return { ...parsed, isLoading: false };
        }
      }
    } catch {}
    return {
      mode: "preset", // "preset" | "gps" | "fallback"
      lat: PRESET_ORIGIN.lat,
      lng: PRESET_ORIGIN.lng,
      city: "Local",
      isLoading: false,
    };
  }

  function saveGpsState() {
    localStorage.setItem(
      STORAGE_KEY_GPS,
      JSON.stringify({
        mode: gpsState.mode,
        lat: gpsState.lat,
        lng: gpsState.lng,
        city: gpsState.city,
      })
    );
  }

  // Vendor quick-list form UI state
  let quickListDietary = "Veg";
  let quickListWindowSec = 1800; // 30 mins default
  let quickListStartMs = null;
  let quickListStopwatchInterval = null;
  let orderFilter = "All";

  // ==================== DOM REFERENCES ====================
  const els = {
    brandLoc: document.getElementById("brand-loc"),
    heroEyebrow: document.getElementById("hero-eyebrow"),
    deviceIdDisplay: document.getElementById("device-id-display"),
    ordersDeviceId: document.getElementById("orders-device-id"),
    btnResetDemo: document.getElementById("btn-reset-demo"),
    tabButtons: document.querySelectorAll(".tab-btn"),
    viewPanels: document.querySelectorAll(".view-panel"),
    ordersBadge: document.getElementById("orders-badge"),

    // KPIs
    kpiSellThrough: document.getElementById("kpi-sell-through"),
    kpiAvgListTime: document.getElementById("kpi-avg-list-time"),
    kpiRepeatUsage: document.getElementById("kpi-repeat-usage"),
    kpiMealsRescued: document.getElementById("kpi-meals-rescued"),
    kpiActiveCap: document.getElementById("kpi-active-cap"),
    quotaStatusPill: document.getElementById("quota-status-pill"),
    quotaCountText: document.getElementById("quota-count-text"),

    // Consumer feed & Hamburger Filter Drawer
    btnFilterMenu: document.getElementById("btn-filter-menu"),
    activeFilterCount: document.getElementById("active-filter-count"),
    activeFilterPills: document.getElementById("active-filter-pills"),
    filterDrawerBackdrop: document.getElementById("filter-drawer-backdrop"),
    filterDrawer: document.getElementById("filter-drawer"),
    btnCloseFilterDrawer: document.getElementById("btn-close-filter-drawer"),
    btnDrawerReset: document.getElementById("btn-drawer-reset"),
    btnDrawerApply: document.getElementById("btn-drawer-apply"),
    radiusSlider: document.getElementById("radius-slider"),
    radiusValue: document.getElementById("radius-value"),
    btnUseGps: document.getElementById("btn-use-gps"),
    btnUseGpsLabel: document.getElementById("btn-use-gps-label"),
    gpsStatusNote: document.getElementById("gps-status-note"),
    dietaryChips: document.querySelectorAll("#dietary-filters .chip"),
    categoryChips: document.querySelectorAll("#category-filters .chip"),
    sortSelect: document.getElementById("sort-select"),
    pendingLockBanner: document.getElementById("pending-lock-banner"),
    feedResultsCount: document.getElementById("feed-results-count"),
    listingsGrid: document.getElementById("listings-grid"),

    // Vendor portal
    activeVendorName: document.getElementById("active-vendor-name"),
    activeVendorPinBadge: document.getElementById("active-vendor-pin-badge"),
    activeVendorMeta: document.getElementById("active-vendor-meta"),
    vStatLive: document.getElementById("v-stat-live"),
    vStatPending: document.getElementById("v-stat-pending"),
    vStatCollected: document.getElementById("v-stat-collected"),
    vendorPinForm: document.getElementById("vendor-pin-form"),
    vendorAdminPinInput: document.getElementById("vendor-admin-pin-input"),
    demoPinHints: document.getElementById("demo-pin-hints"),
    btnOpenNewStore: document.getElementById("btn-open-new-store"),
    btnCloseNewStore: document.getElementById("btn-close-new-store"),
    newStorePanel: document.getElementById("new-store-panel"),
    newStoreForm: document.getElementById("new-store-form"),
    newStoreName: document.getElementById("new-store-name"),
    newStoreArea: document.getElementById("new-store-area"),
    newStoreDistance: document.getElementById("new-store-distance"),
    newStorePin: document.getElementById("new-store-pin"),

    // Quick List Form
    quickListForm: document.getElementById("quick-list-form"),
    listSpeedMeter: document.getElementById("list-speed-meter"),
    listTimerDisplay: document.getElementById("list-timer-display"),
    btnResetListTimer: document.getElementById("btn-reset-list-timer"),
    presetButtons: document.querySelectorAll(".preset-btn"),
    qlTitle: document.getElementById("ql-title"),
    qlCategory: document.getElementById("ql-category"),
    qlDietVeg: document.getElementById("ql-diet-veg"),
    qlDietNonVeg: document.getElementById("ql-diet-nonveg"),
    qlQty: document.getElementById("ql-qty"),
    qlQtyMinus: document.getElementById("ql-qty-minus"),
    qlQtyPlus: document.getElementById("ql-qty-plus"),
    qlOrigPrice: document.getElementById("ql-orig-price"),
    qlDiscPrice: document.getElementById("ql-disc-price"),
    discountPercentBadge: document.getElementById("discount-percent-badge"),
    discountSavingsText: document.getElementById("discount-savings-text"),
    windowButtons: document.querySelectorAll(".window-btn"),
    lastListFeedback: document.getElementById("last-list-feedback"),

    // Vendor verify & lists
    verifyPinForm: document.getElementById("verify-pin-form"),
    verifyPinInput: document.getElementById("verify-pin-input"),
    verifyFeedback: document.getElementById("verify-feedback"),
    vendorPendingOrders: document.getElementById("vendor-pending-orders"),
    vendorListingsList: document.getElementById("vendor-listings-list"),

    // My Orders
    ordersStatCount: document.getElementById("orders-stat-count"),
    ordersStatSaved: document.getElementById("orders-stat-saved"),
    orderFilterChips: document.querySelectorAll("#orders-status-filters .chip"),
    ordersResultsCount: document.getElementById("orders-results-count"),
    ordersGrid: document.getElementById("orders-grid"),

    // Checkout Modal
    checkoutModal: document.getElementById("checkout-modal"),
    modalLockTimer: document.getElementById("modal-lock-timer"),
    checkoutModalBody: document.getElementById("checkout-modal-body"),
    btnCancelLock: document.getElementById("btn-cancel-lock"),
    btnConfirmPay: document.getElementById("btn-confirm-pay"),

    toastContainer: document.getElementById("toast-container"),
  };

  const isConsumerPortal = Boolean(els.listingsGrid);
  const isVendorPortal = Boolean(els.quickListForm);

  // ==================== HELPERS ====================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const mm = String(mins).padStart(2, "0");
    const ss = String(secs).padStart(2, "0");
    if (hrs > 0) {
      return `${hrs}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  }

  function calcDiscountPercent(orig, disc) {
    if (!orig || orig <= 0 || disc >= orig) return 0;
    return Math.round(((orig - disc) / orig) * 100);
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const earthRadiusKm = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(earthRadiusKm * c * 10) / 10;
  }

  function synthesizeCoordsAtDistance(distanceKm, seedIndex = 0, origin = PRESET_ORIGIN) {
    const angle = seedIndex * 1.15 + 0.5;
    const latOffset = (distanceKm / 111) * Math.cos(angle);
    const lngScale = 111 * Math.cos((origin.lat * Math.PI) / 180);
    const lngOffset = (distanceKm / Math.max(20, lngScale)) * Math.sin(angle);
    return {
      lat: Number((origin.lat + latOffset).toFixed(5)),
      lng: Number((origin.lng + lngOffset).toFixed(5)),
    };
  }

  function detectKnownCity(lat, lng) {
    for (const city of KNOWN_CITIES) {
      if (haversineKm(lat, lng, city.lat, city.lng) <= city.radiusKm) {
        return city.name;
      }
    }
    return null;
  }

  function applyCityLabels(cityName) {
    const resolved = cityName || "Local";
    gpsState.city = resolved;
    if (els.brandLoc) {
      els.brandLoc.textContent = isVendorPortal
        ? resolved === "Local"
          ? "Vendor Operations Portal"
          : `${resolved} • Vendor Portal`
        : `${resolved} Surplus Rescue`;
    }
    if (els.heroEyebrow) {
      els.heroEyebrow.textContent = `Live ${resolved} Surplus Rescue`;
    }

    // Update seeded food services' displayed area to match current city when outside Kanpur
    const inKanpurPreset =
      gpsState.mode !== "gps" ||
      haversineKm(gpsState.lat, gpsState.lng, PRESET_ORIGIN.lat, PRESET_ORIGIN.lng) <= 25;

    state.vendors.forEach((v) => {
      if (v.isSeeded === false) return;
      const preset = PRESET_VENDOR_COORDS[v.id];
      if (inKanpurPreset && preset) {
        v.area = preset.presetArea;
      } else {
        const zone = v.localZone || (preset && preset.localZone) || "Nearby Kitchen";
        v.area = resolved === "Local" ? `${zone} • Near You` : `${zone}, ${resolved}`;
      }
    });
  }

  async function resolveAndUpdateCity(lat, lng) {
    const quickCity = detectKnownCity(lat, lng);
    if (quickCity) {
      applyCityLabels(quickCity);
      updateGpsUi();
      renderConsumerFeed();
      renderVendorPortal();
    }

    // Best-effort reverse geocode when online to get exact city/town anywhere in the world
    if (typeof fetch !== "function" || !navigator.onLine) return;
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=10`;
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) return;
      const data = await res.json();
      const addr = (data && data.address) || {};
      const city =
        addr.city ||
        addr.town ||
        addr.municipality ||
        addr.state_district ||
        addr.county ||
        addr.state;
      if (city && gpsState.mode === "gps") {
        applyCityLabels(city);
        saveGpsState();
        saveState(state);
        updateGpsUi();
        renderConsumerFeed();
        renderVendorPortal();
      }
    } catch {
      // Offline or blocked reverse geocode; fallback city label already applied
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function applyGpsDistances(userLat, userLng) {
    const distFromPresetOrigin = haversineKm(
      userLat,
      userLng,
      PRESET_ORIGIN.lat,
      PRESET_ORIGIN.lng
    );
    const localizeSeededToUserGps = distFromPresetOrigin > 25;

    state.vendors.forEach((v) => {
      const isSeeded = v.isSeeded !== false;
      const targetLat =
        isSeeded && localizeSeededToUserGps
          ? userLat + (v.lat - PRESET_ORIGIN.lat)
          : v.lat;
      const targetLng =
        isSeeded && localizeSeededToUserGps
          ? userLng + (v.lng - PRESET_ORIGIN.lng)
          : v.lng;
      v.distanceKm = Math.max(
        0.1,
        haversineKm(userLat, userLng, targetLat, targetLng)
      );
    });
    gpsState = {
      mode: "gps",
      lat: userLat,
      lng: userLng,
      city: detectKnownCity(userLat, userLng) || "Your Area",
      isLoading: false,
    };
    applyCityLabels(gpsState.city);
    saveGpsState();
    saveState(state);
    updateGpsUi();
    renderConsumerFeed();
    renderVendorPortal();
    resolveAndUpdateCity(userLat, userLng);
  }

  function applyPresetDistances(mode = "preset") {
    state.vendors.forEach((v) => {
      if (typeof v.presetDistanceKm === "number") {
        v.distanceKm = v.presetDistanceKm;
      } else {
        v.distanceKm = Math.max(
          0.1,
          haversineKm(PRESET_ORIGIN.lat, PRESET_ORIGIN.lng, v.lat, v.lng)
        );
      }
    });
    gpsState = {
      mode,
      lat: PRESET_ORIGIN.lat,
      lng: PRESET_ORIGIN.lng,
      city: "Kanpur",
      isLoading: false,
    };
    applyCityLabels("Kanpur");
    saveGpsState();
    saveState(state);
    updateGpsUi();
    renderConsumerFeed();
    renderVendorPortal();
  }

  function updateGpsUi() {
    if (!els.btnUseGps || !els.gpsStatusNote || !els.btnUseGpsLabel) return;
    els.btnUseGps.disabled = gpsState.isLoading;
    els.btnUseGps.classList.toggle("active", gpsState.mode === "gps");
    els.btnUseGps.classList.toggle("fallback", gpsState.mode === "fallback");
    els.gpsStatusNote.classList.remove("live", "fallback");

    if (gpsState.isLoading) {
      els.btnUseGpsLabel.textContent = "Locating...";
      els.gpsStatusNote.textContent = "Requesting GPS...";
      return;
    }

    if (gpsState.mode === "gps") {
      els.btnUseGpsLabel.textContent = "GPS Active";
      els.gpsStatusNote.textContent = `${gpsState.city} (${gpsState.lat.toFixed(2)}, ${gpsState.lng.toFixed(2)})`;
      els.gpsStatusNote.classList.add("live");
    } else if (gpsState.mode === "fallback") {
      els.btnUseGpsLabel.textContent = "Use My GPS";
      els.gpsStatusNote.textContent = "GPS blocked — preset coords";
      els.gpsStatusNote.classList.add("fallback");
    } else {
      els.btnUseGpsLabel.textContent = "Use My GPS";
      els.gpsStatusNote.textContent = "Preset local coords";
    }
    renderFilterSummaryPills();
  }

  function openFilterDrawer() {
    if (!els.filterDrawer) return;
    els.filterDrawer.classList.add("open");
    els.filterDrawer.setAttribute("aria-hidden", "false");
    els.btnFilterMenu.setAttribute("aria-expanded", "true");
    els.filterDrawerBackdrop.classList.remove("hidden");
  }

  function closeFilterDrawer() {
    if (!els.filterDrawer) return;
    els.filterDrawer.classList.remove("open");
    els.filterDrawer.setAttribute("aria-hidden", "true");
    els.btnFilterMenu.setAttribute("aria-expanded", "false");
    els.filterDrawerBackdrop.classList.add("hidden");
  }

  function renderFilterSummaryPills() {
    if (!els.activeFilterPills) return;
    let activeCount = 0;
    if (filters.radiusKm < MAX_RADIUS_KM) activeCount += 1;
    if (filters.dietary !== "All") activeCount += 1;
    if (filters.category !== "All") activeCount += 1;
    if (filters.sortBy !== "distance") activeCount += 1;
    if (gpsState.mode === "gps") activeCount += 1;

    if (activeCount > 0) {
      els.activeFilterCount.textContent = String(activeCount);
      els.activeFilterCount.classList.remove("hidden");
    } else {
      els.activeFilterCount.classList.add("hidden");
    }

    const pills = [
      {
        label: `Within ${filters.radiusKm.toFixed(1)} km`,
        cls: filters.radiusKm < MAX_RADIUS_KM ? "accent" : "",
      },
      {
        label: filters.dietary === "All" ? "All Dietary" : filters.dietary,
        cls: filters.dietary !== "All" ? "accent" : "",
      },
      {
        label: filters.category === "All" ? "All Categories" : filters.category,
        cls: filters.category !== "All" ? "accent" : "",
      },
      {
        label: filters.sortBy === "closing" ? "Closing Soonest" : "Nearest First",
        cls: filters.sortBy !== "distance" ? "accent" : "",
      },
    ];

    if (gpsState.mode === "gps") {
      pills.push({ label: "GPS Active", cls: "gps" });
    }

    els.activeFilterPills.innerHTML = pills
      .map(
        (p) =>
          `<button type="button" class="summary-pill ${p.cls}" data-open-filter-drawer>${escapeHtml(p.label)}</button>`
      )
      .join("");
  }

  function requestUserGps({ silent = false } = {}) {
    if (gpsState.isLoading) return;

    if (!("geolocation" in navigator)) {
      applyPresetDistances("fallback");
      if (!silent) {
        showToast("Geolocation unsupported — using preset coordinates.", "warn");
      }
      return;
    }

    gpsState.isLoading = true;
    updateGpsUi();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        applyGpsDistances(latitude, longitude);
        if (!silent) {
          showToast("Food service distances updated using your live GPS.", "info");
        }
      },
      () => {
        applyPresetDistances("fallback");
        if (!silent) {
          showToast("Location access blocked — using preset coordinates.", "warn");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
      }
    );
  }

  function getVendorById(vendorId) {
    return state.vendors.find((v) => v.id === vendorId) || null;
  }

  function getListingById(listingId) {
    return state.listings.find((l) => l.id === listingId) || null;
  }

  function getUserActiveReservations() {
    return state.reservations.filter(
      (r) =>
        r.deviceId === deviceId &&
        (r.status === "locked" || r.status === "confirmed")
    );
  }

  function generateUniquePickupPin() {
    const used = new Set(
      state.reservations
        .filter((r) => r.status === "confirmed" && r.pickupPin)
        .map((r) => r.pickupPin)
    );
    let pin;
    let guard = 0;
    do {
      pin = String(Math.floor(1000 + Math.random() * 9000));
      guard += 1;
    } while (used.has(pin) && guard < 1000);
    return pin;
  }

  function showToast(message, variant = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${variant === "warn" ? "warn" : variant === "error" ? "error" : ""}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  // Deterministic SVG QR-style pass generator (21x21 matrix + 1-unit quiet zone)
  function generateQrSvg(seedText) {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));

    function placeFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = isBorder || isCenter;
        }
      }
    }

    function isReserved(r, c) {
      if (r <= 7 && c <= 7) return true;
      if (r <= 7 && c >= size - 8) return true;
      if (r >= size - 8 && c <= 7) return true;
      if (r === 6 || c === 6) return true;
      return false;
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Timing strips
    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Simple deterministic FNV-1a style hash stream
    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      h ^= seedText.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isReserved(r, c)) continue;
        h ^= (r * 31 + c * 17) & 0xff;
        h = Math.imul(h, 16777619);
        grid[r][c] = ((h >>> 0) % 10) < 5;
      }
    }

    let rects = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) {
          rects += `<rect x="${c + 1}" y="${r + 1}" width="1" height="1" fill="#0F172A"/>`;
        }
      }
    }

    return `<svg viewBox="0 0 ${size + 2} ${size + 2}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-label="QR Pickup Pass">
      <rect width="${size + 2}" height="${size + 2}" fill="#FFFFFF"/>
      ${rects}
    </svg>`;
  }

  // ==================== EXPIRATION & LOCK MAINTENANCE ====================
  function sweepExpirations() {
    const now = Date.now();
    let changed = false;
    const expiredLockIds = [];

    // 1. Expire listings whose pickup window has closed
    for (const listing of state.listings) {
      if (listing.status === "active" && listing.expiresAt <= now) {
        listing.status = "expired";
        changed = true;
      }
    }

    // 2. Release 5-minute locks that hit 00:00 (or whose underlying pickup window closed)
    for (const res of state.reservations) {
      if (
        res.status === "locked" &&
        (res.lockExpiresAt <= now || res.pickupExpiresAt <= now)
      ) {
        res.status = "expired";
        const listing = getListingById(res.listingId);
        if (listing && listing.status === "active" && listing.expiresAt > now) {
          listing.stock += 1;
        }
        expiredLockIds.push(res.id);
        changed = true;
      }
    }

    if (changed) {
      saveState(state);
      if (
        activeModalReservationId &&
        expiredLockIds.includes(activeModalReservationId)
      ) {
        closeCheckoutModal();
        showToast("5-minute checkout lock expired. Bag released back to stock.", "warn");
      }
    }

    return changed;
  }

  // ==================== KPI RENDERING ====================
  function renderKpis() {
    const totalListedUnits = state.listings.reduce(
      (sum, l) => sum + (Number(l.initialStock) || 0),
      0
    );
    const collectedCount = state.reservations.filter(
      (r) => r.status === "collected"
    ).length;

    const sellThroughPct =
      totalListedUnits > 0
        ? Math.min(100, Math.round((collectedCount / totalListedUnits) * 100))
        : 0;

    const listingsWithTime = state.listings.filter(
      (l) => typeof l.listTimeSec === "number"
    );
    const avgListSec =
      listingsWithTime.length > 0
        ? listingsWithTime.reduce((sum, l) => sum + l.listTimeSec, 0) /
          listingsWithTime.length
        : 0;

    // Repeat Usage (%): share of consumers with >2 completed (collected) orders
    const completedByUser = new Map();
    for (const r of state.reservations) {
      if (r.status === "collected" && r.deviceId) {
        completedByUser.set(r.deviceId, (completedByUser.get(r.deviceId) || 0) + 1);
      }
    }
    const totalCompletedUsers = completedByUser.size;
    let repeatUsers = 0;
    for (const count of completedByUser.values()) {
      if (count > 2) repeatUsers += 1;
    }
    const repeatUsagePct =
      totalCompletedUsers > 0
        ? Math.round((repeatUsers / totalCompletedUsers) * 100)
        : 0;

    const activeUserCount = getUserActiveReservations().length;

    els.kpiSellThrough.textContent = `${sellThroughPct}%`;
    els.kpiAvgListTime.textContent = `${avgListSec.toFixed(1)}s`;
    els.kpiRepeatUsage.textContent = `${repeatUsagePct}%`;
    els.kpiMealsRescued.textContent = String(collectedCount);
    els.kpiActiveCap.textContent = `${activeUserCount} / ${MAX_ACTIVE_RESERVATIONS}`;

    if (els.quotaCountText) {
      els.quotaCountText.textContent = `${activeUserCount} / ${MAX_ACTIVE_RESERVATIONS}`;
    }
    if (els.quotaStatusPill) {
      els.quotaStatusPill.classList.toggle(
        "at-limit",
        activeUserCount >= MAX_ACTIVE_RESERVATIONS
      );
    }

    if (els.ordersBadge) {
      if (activeUserCount > 0) {
        els.ordersBadge.textContent = String(activeUserCount);
        els.ordersBadge.classList.remove("hidden");
      } else {
        els.ordersBadge.classList.add("hidden");
      }
    }
  }

  // ==================== CONSUMER FEED ====================
  function renderConsumerFeed() {
    if (!isConsumerPortal) return;
    const now = Date.now();
    const activeLocks = state.reservations.filter(
      (r) => r.deviceId === deviceId && r.status === "locked" && r.lockExpiresAt > now
    );

    if (activeLocks.length > 0 && !activeModalReservationId) {
      const lock = activeLocks[0];
      els.pendingLockBanner.classList.remove("hidden");
      els.pendingLockBanner.innerHTML = `
        <span>
          <strong>Held Bag:</strong> ${escapeHtml(lock.title)} expires in
          <strong data-lock-banner-timer="${lock.id}">${formatDuration(lock.lockExpiresAt - now)}</strong>
        </span>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" data-resume-lock="${lock.id}">Resume Checkout</button>
          <button type="button" class="btn btn-outline-danger" data-release-lock="${lock.id}">Release</button>
        </div>
      `;
    } else {
      els.pendingLockBanner.classList.add("hidden");
      els.pendingLockBanner.innerHTML = "";
    }

    const activeUserCount = getUserActiveReservations().length;
    const atCap = activeUserCount >= MAX_ACTIVE_RESERVATIONS;

    const filtered = state.listings
      .filter((listing) => {
        if (listing.status !== "active" || listing.expiresAt <= now) return false;
        const vendor = getVendorById(listing.vendorId);
        if (!vendor) return false;
        if (vendor.distanceKm > filters.radiusKm) return false;
        if (filters.dietary !== "All" && listing.dietary !== filters.dietary) return false;
        if (filters.category !== "All" && listing.category !== filters.category) return false;
        return true;
      })
      .map((listing) => ({
        listing,
        vendor: getVendorById(listing.vendorId),
      }));

    filtered.sort((a, b) => {
      if (filters.sortBy === "closing") {
        return a.listing.expiresAt - b.listing.expiresAt;
      }
      return a.vendor.distanceKm - b.vendor.distanceKm;
    });

    els.feedResultsCount.textContent = `Showing ${filtered.length} surplus bag${filtered.length === 1 ? "" : "s"} within ${filters.radiusKm.toFixed(1)} km`;

    if (filtered.length === 0) {
      const gpsNoteHtml =
        gpsState.mode === "gps"
          ? `<p>Live GPS is active (${gpsState.city}: ${gpsState.lat.toFixed(3)}, ${gpsState.lng.toFixed(3)}). No active bags match within ${filters.radiusKm.toFixed(1)} km.</p>`
          : `<p>Try expanding your pickup radius slider up to ${MAX_RADIUS_KM.toFixed(1)} km, switching dietary filters, or adding a fresh listing in Vendor Portal.</p>`;

      els.listingsGrid.innerHTML = `
        <div class="empty-state">
          <h3>No surplus bags match your filters</h3>
          ${gpsNoteHtml}
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline" id="btn-clear-filters">Reset Feed Filters</button>
            ${
              gpsState.mode === "gps"
                ? `<button type="button" class="btn btn-primary" id="btn-fallback-preset">Use Preset Coordinates</button>`
                : ""
            }
          </div>
        </div>
      `;
      const clearBtn = document.getElementById("btn-clear-filters");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          filters.radiusKm = MAX_RADIUS_KM;
          filters.dietary = "All";
          filters.category = "All";
          filters.sortBy = "distance";
          syncFilterControls();
          renderConsumerFeed();
        });
      }
      const presetBtn = document.getElementById("btn-fallback-preset");
      if (presetBtn) {
        presetBtn.addEventListener("click", () => {
          applyPresetDistances("preset");
          showToast("Switched back to preset coordinates.", "info");
        });
      }
      return;
    }

    els.listingsGrid.innerHTML = filtered
      .map(({ listing, vendor }) => {
        const discountPct = calcDiscountPercent(
          listing.originalPrice,
          listing.discountedPrice
        );
        const remainingMs = listing.expiresAt - now;
        const isUrgent = remainingMs <= 20 * 60 * 1000;
        const isVeg = listing.dietary === "Veg";
        const stockOut = listing.stock <= 0;
        const stockLow = listing.stock > 0 && listing.stock <= 2;

        const isBakery = listing.category === "Bakery";
        const initialTotal = Math.max(1, Number(listing.initialStock) || listing.stock || 1);
        const stockPct = Math.min(100, Math.round((listing.stock / initialTotal) * 100));
        const catIconSvg = isBakery
          ? `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2a5 5 0 00-5 5v1.268A2 2 0 003 10.2V14a3 3 0 003 3h8a3 3 0 003-3v-3.8a2 2 0 00-2-1.932V7a5 5 0 00-5-5zm-3 5a3 3 0 116 0v1H7V7z"/></svg>`
          : `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 10a7 7 0 0114 0H3zm0 2h14v1a4 4 0 01-4 4H7a4 4 0 01-4-4v-1z"/></svg>`;

        let btnText = "Reserve Bag";
        if (stockOut) btnText = "Sold Out";
        else if (atCap) btnText = `Limit Reached (${MAX_ACTIVE_RESERVATIONS}/${MAX_ACTIVE_RESERVATIONS})`;

        return `
          <article class="bag-card" data-listing-card="${listing.id}">
            <div class="bag-card-banner ${isBakery ? "bakery" : "meals"}">
              <div class="banner-left">
                <span class="banner-cat-icon">${catIconSvg}</span>
                <span class="category-badge">${escapeHtml(listing.category)}</span>
                <span class="discount-badge">${discountPct}% OFF</span>
              </div>
              <span class="urgency-badge ${isUrgent ? "urgent" : ""}" data-listing-countdown="${listing.id}">
                Closes in ${formatDuration(remainingMs)}
              </span>
            </div>

            <div class="bag-card-content">
              <div>
                <div class="bag-title-row">
                  <span class="diet-mark ${isVeg ? "veg" : "non-veg"}" title="${escapeHtml(listing.dietary)}"><span></span></span>
                  <h3>${escapeHtml(listing.title)}</h3>
                </div>

                <div class="bag-vendor-row">
                  <span class="vendor-name">${escapeHtml(vendor.name)}</span>
                  <span class="distance-tag">${vendor.distanceKm.toFixed(1)} km</span>
                </div>
                <div class="mini-row-sub">${escapeHtml(vendor.area)}</div>
              </div>

              <div class="bag-card-bottom">
                <div class="price-block" style="flex:1;">
                  <div class="price-line">
                    <span class="price-now">₹${listing.discountedPrice}</span>
                    <span class="price-was">₹${listing.originalPrice}</span>
                  </div>
                  <div class="stock-meter-wrap">
                    <span class="stock-label ${stockOut ? "out" : stockLow ? "low" : ""}">
                      ${stockOut ? "0 bags left" : `${listing.stock} of ${initialTotal} left`}
                    </span>
                    <div class="stock-meter-track">
                      <div class="stock-meter-fill ${stockOut ? "out" : stockLow ? "low" : ""}" style="width:${stockPct}%"></div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  class="btn btn-primary"
                  data-reserve-id="${listing.id}"
                  ${stockOut || atCap ? "disabled" : ""}
                >
                  ${btnText}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function syncFilterControls() {
    if (!isConsumerPortal) return;
    els.radiusSlider.value = String(filters.radiusKm);
    els.radiusValue.textContent = `${filters.radiusKm.toFixed(1)} km`;
    els.sortSelect.value = filters.sortBy;

    els.dietaryChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.diet === filters.dietary);
    });
    els.categoryChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.cat === filters.category);
    });
    renderFilterSummaryPills();
  }

  // ==================== 5-MINUTE LOCK & CHECKOUT MODAL ====================
  function startReservationLock(listingId) {
    // If user skipped sign-in (guest mode), require authentication before reserving any bag
    if (
      window.SaveBiteAuth &&
      typeof window.SaveBiteAuth.getCurrentUser === "function" &&
      !window.SaveBiteAuth.getCurrentUser()
    ) {
      showToast("Please sign in to reserve a surplus bag.", "warn");
      window.SaveBiteAuth.openAuthModal("signin", {
        reason: "Sign In Required to Reserve",
        onSuccess: () => startReservationLock(listingId),
      });
      return;
    }

    const now = Date.now();
    const activeCount = getUserActiveReservations().length;
    if (activeCount >= MAX_ACTIVE_RESERVATIONS) {
      showToast(`Reservation limit reached (max ${MAX_ACTIVE_RESERVATIONS} active unpaid/uncollected bags).`, "error");
      return;
    }

    const listing = getListingById(listingId);
    if (!listing || listing.status !== "active" || listing.expiresAt <= now) {
      showToast("Sorry, this listing has just expired.", "warn");
      renderConsumerFeed();
      return;
    }

    if (listing.stock <= 0) {
      showToast("This surplus bag is currently sold out.", "warn");
      renderConsumerFeed();
      return;
    }

    const vendor = getVendorById(listing.vendorId);
    listing.stock -= 1;

    const reservation = {
      id: `r-${now}-${Math.floor(Math.random() * 1000)}`,
      deviceId,
      listingId: listing.id,
      vendorId: vendor.id,
      title: listing.title,
      vendorName: vendor.name,
      area: vendor.area,
      category: listing.category,
      dietary: listing.dietary,
      originalPrice: listing.originalPrice,
      discountedPrice: listing.discountedPrice,
      status: "locked",
      pickupPin: null,
      createdAt: now,
      lockExpiresAt: now + LOCK_DURATION_MS,
      pickupExpiresAt: listing.expiresAt,
    };

    state.reservations.unshift(reservation);
    saveState(state);

    renderKpis();
    renderConsumerFeed();
    renderVendorPortal();
    openCheckoutModal(reservation.id);
  }

  function openCheckoutModal(reservationId) {
    const res = state.reservations.find((r) => r.id === reservationId);
    if (!res || res.status !== "locked") return;

    activeModalReservationId = res.id;
    const now = Date.now();
    const isVeg = res.dietary === "Veg";
    const savings = res.originalPrice - res.discountedPrice;

    els.modalLockTimer.textContent = formatDuration(res.lockExpiresAt - now);
    els.checkoutModalBody.innerHTML = `
      <div class="modal-item-summary">
        <div class="bag-badges">
          <span class="category-badge">${escapeHtml(res.category)}</span>
          <span class="diet-mark ${isVeg ? "veg" : "non-veg"}"><span></span></span>
          <span class="mini-row-sub">${escapeHtml(res.dietary)}</span>
        </div>
        <h3>${escapeHtml(res.title)}</h3>
        <div class="mini-row-sub">${escapeHtml(res.vendorName)} • ${escapeHtml(res.area)}</div>
      </div>

      <div class="modal-price-breakdown">
        <div class="breakdown-row">
          <span>Original Retail Value</span>
          <span>₹${res.originalPrice}</span>
        </div>
        <div class="breakdown-row">
          <span>SaveBite Surplus Discount</span>
          <span style="color:var(--emerald-dark);font-weight:700;">-₹${savings}</span>
        </div>
        <div class="breakdown-row total">
          <span>Total Due</span>
          <span>₹${res.discountedPrice}</span>
        </div>
      </div>

      <p class="modal-note">
        1 bag is locked exclusively for <strong>${escapeHtml(deviceId)}</strong>. If the timer hits 00:00 or you cancel, it returns immediately to live inventory.
      </p>
    `;

    els.checkoutModal.classList.remove("hidden");
  }

  function closeCheckoutModal() {
    activeModalReservationId = null;
    if (els.checkoutModal) {
      els.checkoutModal.classList.add("hidden");
    }
  }

  function releaseReservationLock(reservationId, reason = "cancelled") {
    const res = state.reservations.find((r) => r.id === reservationId);
    if (!res || res.status !== "locked") {
      closeCheckoutModal();
      return;
    }

    res.status = reason === "expired" ? "expired" : "cancelled";
    const listing = getListingById(res.listingId);
    if (listing && listing.status === "active" && listing.expiresAt > Date.now()) {
      listing.stock += 1;
    }

    saveState(state);
    closeCheckoutModal();
    renderKpis();
    renderConsumerFeed();
    renderVendorPortal();
    renderOrders();

    showToast("Reservation cancelled — 1 bag released back to stock.", "info");
  }

  function confirmAndPayReservation(reservationId) {
    const now = Date.now();
    const res = state.reservations.find((r) => r.id === reservationId);
    if (!res || res.status !== "locked") {
      closeCheckoutModal();
      return;
    }

    if (res.lockExpiresAt <= now || res.pickupExpiresAt <= now) {
      sweepExpirations();
      renderKpis();
      renderConsumerFeed();
      renderVendorPortal();
      renderOrders();
      return;
    }

    const pin = generateUniquePickupPin();
    res.status = "confirmed";
    res.paidAt = now;
    res.pickupPin = pin;

    saveState(state);
    closeCheckoutModal();
    renderKpis();
    renderConsumerFeed();
    renderVendorPortal();
    renderOrders();

    showToast(`Confirmed! Your Pickup PIN is ${pin}.`, "info");
    switchTab("orders");
  }

  // ==================== MY ORDERS VIEW ====================
  function renderOrders() {
    if (!isConsumerPortal || !els.ordersGrid) return;
    const now = Date.now();
    const allUserOrders = state.reservations.filter(
      (r) => r.deviceId === deviceId && r.status !== "cancelled" && r.status !== "expired"
    );

    const paidOrders = allUserOrders.filter(
      (r) => r.status === "confirmed" || r.status === "collected"
    );
    const totalSavedRs = paidOrders.reduce(
      (sum, r) => sum + Math.max(0, (r.originalPrice || 0) - (r.discountedPrice || 0)),
      0
    );

    if (els.ordersStatCount) els.ordersStatCount.textContent = String(paidOrders.length);
    if (els.ordersStatSaved) els.ordersStatSaved.textContent = `₹${totalSavedRs}`;

    els.orderFilterChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.orderFilter === orderFilter);
    });

    const filteredOrders = allUserOrders.filter((r) => {
      if (orderFilter === "active") return r.status === "locked" || r.status === "confirmed";
      if (orderFilter === "collected") return r.status === "collected";
      return true;
    });

    if (els.ordersResultsCount) {
      els.ordersResultsCount.textContent = `${filteredOrders.length} pass${filteredOrders.length === 1 ? "" : "es"}`;
    }

    if (filteredOrders.length === 0) {
      const emptyMsg =
        allUserOrders.length === 0
          ? "Reserve a surplus bag from the Consumer Feed to generate your 4-digit Pickup PIN and QR Pass."
          : "No pickup passes match this status filter.";
      els.ordersGrid.innerHTML = `
        <div class="empty-state">
          <h3>${allUserOrders.length === 0 ? "No active pickup passes yet" : "No matching passes"}</h3>
          <p>${emptyMsg}</p>
          ${
            allUserOrders.length === 0
              ? `<button type="button" class="btn btn-primary" id="btn-go-feed">Browse Surplus Bags</button>`
              : `<button type="button" class="btn btn-outline" id="btn-show-all-orders">Show All Passes</button>`
          }
        </div>
      `;
      const goBtn = document.getElementById("btn-go-feed");
      if (goBtn) {
        goBtn.addEventListener("click", () => switchTab("consumer"));
      }
      const showAllBtn = document.getElementById("btn-show-all-orders");
      if (showAllBtn) {
        showAllBtn.addEventListener("click", () => {
          orderFilter = "All";
          renderOrders();
        });
      }
      return;
    }

    els.ordersGrid.innerHTML = filteredOrders
      .map((order) => {
        const isLocked = order.status === "locked";
        const isCollected = order.status === "collected";
        const isVeg = order.dietary === "Veg";

        if (isLocked) {
          return `
            <article class="order-pass-card ready-card">
              <div class="order-pass-header">
                <span class="status-pill urgent">Pending Checkout</span>
                <span class="urgency-badge urgent" data-order-countdown="${order.id}">
                  Lock: ${formatDuration(order.lockExpiresAt - now)}
                </span>
              </div>
              <div class="order-pass-body">
                <div class="order-info">
                  <div class="bag-badges" style="margin-bottom:6px;">
                    <span class="diet-mark ${isVeg ? "veg" : "non-veg"}"><span></span></span>
                    <span class="category-badge">${escapeHtml(order.category)}</span>
                  </div>
                  <h3>${escapeHtml(order.title)}</h3>
                  <div class="order-vendor">${escapeHtml(order.vendorName)}</div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                    <button type="button" class="btn btn-primary" data-resume-lock="${order.id}">Complete Payment (₹${order.discountedPrice})</button>
                    <button type="button" class="btn btn-outline-danger" data-release-lock="${order.id}">Cancel</button>
                  </div>
                </div>
              </div>
            </article>
          `;
        }

        const qrSvg = generateQrSvg(`${order.id}:${order.pickupPin}:${order.deviceId}`);
        const statusClass = isCollected ? "collected" : "active";
        const statusLabel = isCollected ? "Collected ✓" : "Ready for Pickup";
        const pickupExpired = !isCollected && order.pickupExpiresAt <= now;

        return `
          <article class="order-pass-card ${isCollected ? "collected" : "ready-card"}">
            <div class="order-pass-header">
              <span class="status-pill ${statusClass}">${statusLabel}</span>
              <span class="mini-row-sub">Paid ₹${order.discountedPrice} (Saved ₹${order.originalPrice - order.discountedPrice})</span>
            </div>
            <div class="order-pass-body">
              <div class="order-info">
                <div class="bag-badges" style="margin-bottom:6px;">
                  <span class="diet-mark ${isVeg ? "veg" : "non-veg"}"><span></span></span>
                  <span class="category-badge">${escapeHtml(order.category)}</span>
                </div>
                <h3>${escapeHtml(order.title)}</h3>
                <div class="order-vendor">${escapeHtml(order.vendorName)} • ${escapeHtml(order.area)}</div>

                <div class="pickup-pin-row">
                  <div class="pickup-pin-box">
                    <span>4-Digit Pickup PIN</span>
                    <strong>${escapeHtml(order.pickupPin)}</strong>
                  </div>
                  <button
                    type="button"
                    class="btn-copy-pin"
                    data-copy-pin="${escapeHtml(order.pickupPin)}"
                    title="Copy 4-digit Pickup PIN"
                  >
                    Copy PIN
                  </button>
                </div>
              </div>

              <div class="qr-pass-box">
                ${qrSvg}
                <span class="qr-caption">SB-${escapeHtml(order.pickupPin)}</span>
              </div>
            </div>
            <div class="order-pass-footer">
              <span>Order #${escapeHtml(order.id.slice(-6).toUpperCase())}</span>
              ${
                isCollected
                  ? `<span>Verified &amp; collected at counter</span>`
                  : pickupExpired
                  ? `<span style="color:var(--amber-dark);font-weight:700;">Window closed — verify with vendor</span>`
                  : `<span data-order-countdown="${order.id}">Pickup closes in ${formatDuration(order.pickupExpiresAt - now)}</span>`
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ==================== VENDOR PORTAL ====================
  function getActiveVendor() {
    let vendor = getVendorById(state.activeVendorId);
    if (!vendor && state.vendors.length > 0) {
      vendor = state.vendors[0];
      state.activeVendorId = vendor.id;
      saveState(state);
    }
    return vendor;
  }

  function renderVendorPortal() {
    if (!isVendorPortal) return;
    const vendor = getActiveVendor();
    if (!vendor) return;
    const now = Date.now();

    els.activeVendorName.textContent = vendor.name;
    els.activeVendorPinBadge.textContent = `Admin PIN: ${vendor.adminPin}`;
    els.activeVendorMeta.textContent = `${vendor.area} • ${vendor.distanceKm.toFixed(1)} km • ${vendor.categoryFocus}`;

    // Render quick-switch store PIN chips
    els.demoPinHints.innerHTML =
      `<span>Store PINs:</span>` +
      state.vendors
        .map(
          (v) => `
          <button
            type="button"
            class="pin-hint-chip ${v.id === vendor.id ? "active" : ""}"
            data-switch-vendor-pin="${escapeHtml(v.adminPin)}"
          >
            ${escapeHtml(v.adminPin)} — ${escapeHtml(v.name)}
          </button>
        `
        )
        .join("");

    // Pending pickups & live store mini-stats
    const pendingOrders = state.reservations.filter(
      (r) => r.vendorId === vendor.id && r.status === "confirmed"
    );
    const collectedHere = state.reservations.filter(
      (r) => r.vendorId === vendor.id && r.status === "collected"
    ).length;
    const vendorListings = state.listings.filter((l) => l.vendorId === vendor.id);
    const liveBags = vendorListings
      .filter((l) => l.status === "active" && l.expiresAt > now)
      .reduce((sum, l) => sum + (Number(l.stock) || 0), 0);

    if (els.vStatLive) els.vStatLive.textContent = String(liveBags);
    if (els.vStatPending) els.vStatPending.textContent = String(pendingOrders.length);
    if (els.vStatCollected) els.vStatCollected.textContent = String(collectedHere);

    if (pendingOrders.length === 0) {
      els.vendorPendingOrders.innerHTML = `<div class="mini-row-sub">No pending customer pickups for ${escapeHtml(vendor.name)} right now.</div>`;
    } else {
      els.vendorPendingOrders.innerHTML = pendingOrders
        .map(
          (o) => `
          <div class="mini-row-card">
            <div>
              <div class="mini-row-title">${escapeHtml(o.title)}</div>
              <div class="mini-row-sub">Customer ${escapeHtml(o.deviceId)} • Paid ₹${o.discountedPrice}</div>
            </div>
            <span class="status-pill urgent">Awaiting PIN</span>
          </div>
        `
        )
        .join("");
    }

    // Active & recent listings for active vendor
    if (vendorListings.length === 0) {
      els.vendorListingsList.innerHTML = `<div class="mini-row-sub">No surplus bags listed for this store yet. Use the 30-Second Quick List!</div>`;
    } else {
      els.vendorListingsList.innerHTML = vendorListings
        .map((l) => {
          const isExpired = l.status === "expired" || l.expiresAt <= now;
          const remaining = l.expiresAt - now;
          let pillHtml;
          if (isExpired) {
            pillHtml = `<span class="status-pill expired">Expired</span>`;
          } else if (l.stock <= 0) {
            pillHtml = `<span class="status-pill collected">Sold Out</span>`;
          } else {
            pillHtml = `<span class="status-pill ${remaining <= 20 * 60 * 1000 ? "urgent" : "active"}" data-vendor-listing-countdown="${l.id}">${formatDuration(remaining)}</span>`;
          }

          return `
            <div class="mini-row-card">
              <div>
                <div class="mini-row-title">${escapeHtml(l.title)}</div>
                <div class="mini-row-sub">
                  ${l.stock}/${l.initialStock} left • ₹${l.discountedPrice} (was ₹${l.originalPrice}) • Listed in ${l.listTimeSec.toFixed(1)}s
                </div>
              </div>
              ${pillHtml}
            </div>
          `;
        })
        .join("");
    }
  }

  // Quick-list speed timer
  function ensureQuickListTimerStarted() {
    if (quickListStartMs !== null) return;
    quickListStartMs = performance.now();
    els.listSpeedMeter.classList.add("active");
    if (quickListStopwatchInterval) clearInterval(quickListStopwatchInterval);
    quickListStopwatchInterval = setInterval(() => {
      if (quickListStartMs === null) return;
      const elapsed = (performance.now() - quickListStartMs) / 1000;
      els.listTimerDisplay.textContent = `Listing: ${elapsed.toFixed(1)}s`;
      els.listSpeedMeter.classList.toggle("warning", elapsed > 30);
    }, 100);
  }

  function resetQuickListTimer() {
    quickListStartMs = null;
    if (quickListStopwatchInterval) {
      clearInterval(quickListStopwatchInterval);
      quickListStopwatchInterval = null;
    }
    if (els.listSpeedMeter) {
      els.listSpeedMeter.classList.remove("active", "warning");
    }
    if (els.listTimerDisplay) {
      els.listTimerDisplay.textContent = "Ready (0.0s)";
    }
  }

  function updateDiscountPreview() {
    if (!isVendorPortal) return;
    const orig = Number(els.qlOrigPrice.value) || 0;
    const disc = Number(els.qlDiscPrice.value) || 0;
    if (orig <= 0 || disc <= 0 || disc >= orig) {
      els.discountPercentBadge.textContent = "Invalid";
      els.discountPercentBadge.classList.add("invalid");
      els.discountSavingsText.textContent = "Discounted price must be lower than original";
      return;
    }
    const pct = calcDiscountPercent(orig, disc);
    els.discountPercentBadge.textContent = `${pct}% OFF`;
    els.discountPercentBadge.classList.remove("invalid");
    els.discountSavingsText.textContent = `₹${orig} → ₹${disc} (saves ₹${orig - disc})`;
  }

  function applyQuickPreset(presetKey) {
    ensureQuickListTimerStarted();
    const presets = {
      bakery: {
        title: "Bakery Assortment Surprise Bag",
        category: "Bakery",
        dietary: "Veg",
        qty: 4,
        orig: 260,
        disc: 90,
      },
      meal: {
        title: "Evening Homestyle Meal Box",
        category: "Full Meals",
        dietary: "Veg",
        qty: 5,
        orig: 220,
        disc: 85,
      },
      snacks: {
        title: "Artisan Cafe Snacks Pack",
        category: "Bakery",
        dietary: "Veg",
        qty: 6,
        orig: 180,
        disc: 70,
      },
    };
    const p = presets[presetKey];
    if (!p) return;

    els.qlTitle.value = p.title;
    els.qlCategory.value = p.category;
    setQuickListDietary(p.dietary);
    els.qlQty.value = String(p.qty);
    els.qlOrigPrice.value = String(p.orig);
    els.qlDiscPrice.value = String(p.disc);
    updateDiscountPreview();
  }

  function setQuickListDietary(val) {
    quickListDietary = val;
    if (!isVendorPortal) return;
    els.qlDietVeg.classList.toggle("active", val === "Veg");
    els.qlDietNonVeg.classList.toggle("active", val === "Non-Veg");
  }

  // ==================== TAB NAVIGATION ====================
  function switchTab(tabKey) {
    closeFilterDrawer();
    activeTab = tabKey;
    els.tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabKey;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    els.viewPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${tabKey}`);
    });

    if (tabKey === "consumer") renderConsumerFeed();
    if (tabKey === "vendor") renderVendorPortal();
    if (tabKey === "orders") renderOrders();
  }

  // ==================== 1-SECOND SURGICAL TICKER ====================
  function tickEverySecond() {
    const expiredSomething = sweepExpirations();
    if (expiredSomething) {
      renderKpis();
      renderConsumerFeed();
      renderVendorPortal();
      renderOrders();
      return;
    }

    const now = Date.now();

    // Update feed listing countdowns in place
    document.querySelectorAll("[data-listing-countdown]").forEach((el) => {
      const id = el.getAttribute("data-listing-countdown");
      const listing = getListingById(id);
      if (!listing) return;
      const rem = listing.expiresAt - now;
      el.textContent = `Closes in ${formatDuration(rem)}`;
      el.classList.toggle("urgent", rem <= 20 * 60 * 1000);
    });

    // Update vendor listing countdowns in place
    document.querySelectorAll("[data-vendor-listing-countdown]").forEach((el) => {
      const id = el.getAttribute("data-vendor-listing-countdown");
      const listing = getListingById(id);
      if (!listing) return;
      const rem = listing.expiresAt - now;
      el.textContent = formatDuration(rem);
    });

    // Update active modal countdown
    if (activeModalReservationId) {
      const res = state.reservations.find((r) => r.id === activeModalReservationId);
      if (res && res.status === "locked") {
        els.modalLockTimer.textContent = formatDuration(res.lockExpiresAt - now);
      }
    }

    // Update pending lock banner timer
    document.querySelectorAll("[data-lock-banner-timer]").forEach((el) => {
      const id = el.getAttribute("data-lock-banner-timer");
      const res = state.reservations.find((r) => r.id === id);
      if (res && res.status === "locked") {
        el.textContent = formatDuration(res.lockExpiresAt - now);
      }
    });

    // Update order card countdowns
    document.querySelectorAll("[data-order-countdown]").forEach((el) => {
      const id = el.getAttribute("data-order-countdown");
      const order = state.reservations.find((r) => r.id === id);
      if (!order) return;
      if (order.status === "locked") {
        el.textContent = `Lock: ${formatDuration(order.lockExpiresAt - now)}`;
      } else if (order.status === "confirmed") {
        const rem = order.pickupExpiresAt - now;
        el.textContent =
          rem > 0
            ? `Pickup closes in ${formatDuration(rem)}`
            : "Window closed — verify with vendor";
      }
    });
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    // Consumer tabs
    els.tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // Reset Data (works on both Consumer & Vendor portals)
    if (els.btnResetDemo) {
      els.btnResetDemo.addEventListener("click", async () => {
        const client = getSupaClient();
        if (client) {
          try {
            await client.from("savebite_reservations").delete().neq("id", "");
            await client.from("savebite_listings").delete().neq("id", "");
            await client.from("savebite_vendors").delete().neq("id", "");
          } catch {}
        }
        state = buildSeedState();
        saveState(state);
        closeCheckoutModal();
        closeFilterDrawer();
        resetQuickListTimer();
        setQuickListDietary("Veg");
        quickListWindowSec = 1800;
        if (els.windowButtons && els.windowButtons.length) {
          els.windowButtons.forEach((b) =>
            b.classList.toggle("active", Number(b.dataset.windowSec) === 1800)
          );
        }
        if (els.newStorePanel) els.newStorePanel.classList.add("hidden");
        gpsState = {
          mode: "preset",
          lat: PRESET_ORIGIN.lat,
          lng: PRESET_ORIGIN.lng,
          city: "Local",
          isLoading: false,
        };
        applyCityLabels("Local");
        saveGpsState();
        updateGpsUi();
        filters.radiusKm = MAX_RADIUS_KM;
        filters.dietary = "All";
        filters.category = "All";
        filters.sortBy = "distance";
        orderFilter = "All";
        syncFilterControls();
        if (els.verifyFeedback) els.verifyFeedback.classList.add("hidden");
        if (els.lastListFeedback) els.lastListFeedback.classList.add("hidden");
        renderKpis();
        renderConsumerFeed();
        renderVendorPortal();
        renderOrders();
        if (isConsumerPortal) {
          requestUserGps({ silent: true });
        }
        showToast("Local food services & listings reset.", "info");
      });
    }

    if (isConsumerPortal) {
      // Hamburger Filter Drawer
      els.btnFilterMenu.addEventListener("click", () => {
        if (els.filterDrawer.classList.contains("open")) {
          closeFilterDrawer();
        } else {
          openFilterDrawer();
        }
      });

      els.btnCloseFilterDrawer.addEventListener("click", closeFilterDrawer);
      els.btnDrawerApply.addEventListener("click", closeFilterDrawer);
      els.filterDrawerBackdrop.addEventListener("click", closeFilterDrawer);

      els.btnDrawerReset.addEventListener("click", () => {
        filters.radiusKm = MAX_RADIUS_KM;
        filters.dietary = "All";
        filters.category = "All";
        filters.sortBy = "distance";
        if (gpsState.mode === "gps") {
          applyPresetDistances("preset");
        }
        syncFilterControls();
        renderConsumerFeed();
        showToast("Filters reset to defaults.", "info");
      });

      els.activeFilterPills.addEventListener("click", (e) => {
        if (e.target.closest("[data-open-filter-drawer]")) {
          openFilterDrawer();
        }
      });

      // Consumer Filters & GPS
      els.radiusSlider.addEventListener("input", (e) => {
        filters.radiusKm = Number(e.target.value);
        els.radiusValue.textContent = `${filters.radiusKm.toFixed(1)} km`;
        renderFilterSummaryPills();
        renderConsumerFeed();
      });

      els.btnUseGps.addEventListener("click", () => {
        if (gpsState.mode === "gps") {
          applyPresetDistances("preset");
          showToast("Restored preset store coordinates.", "info");
        } else {
          requestUserGps();
        }
      });

      els.dietaryChips.forEach((chip) => {
        chip.addEventListener("click", () => {
          filters.dietary = chip.dataset.diet;
          syncFilterControls();
          renderConsumerFeed();
        });
      });

      els.categoryChips.forEach((chip) => {
        chip.addEventListener("click", () => {
          filters.category = chip.dataset.cat;
          syncFilterControls();
          renderConsumerFeed();
        });
      });

      els.sortSelect.addEventListener("change", (e) => {
        filters.sortBy = e.target.value;
        renderFilterSummaryPills();
        renderConsumerFeed();
      });

      // Delegate Reserve Bag clicks in Feed
      els.listingsGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-reserve-id]");
        if (!btn) return;
        startReservationLock(btn.getAttribute("data-reserve-id"));
      });

      // Delegate Resume / Release Lock & Copy PIN
      document.body.addEventListener("click", (e) => {
        const copyBtn = e.target.closest("[data-copy-pin]");
        if (copyBtn) {
          const pin = copyBtn.getAttribute("data-copy-pin");
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pin).catch(() => {});
          }
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = "Copy PIN";
          }, 1400);
          showToast(`Pickup PIN ${pin} copied.`, "info");
          return;
        }
        const resumeBtn = e.target.closest("[data-resume-lock]");
        if (resumeBtn) {
          openCheckoutModal(resumeBtn.getAttribute("data-resume-lock"));
          return;
        }
        const releaseBtn = e.target.closest("[data-release-lock]");
        if (releaseBtn) {
          releaseReservationLock(releaseBtn.getAttribute("data-release-lock"), "cancelled");
        }
      });

      // My Orders status filter chips
      els.orderFilterChips.forEach((chip) => {
        chip.addEventListener("click", () => {
          orderFilter = chip.dataset.orderFilter;
          renderOrders();
        });
      });

      // Checkout Modal Buttons
      els.btnCancelLock.addEventListener("click", () => {
        if (activeModalReservationId) {
          releaseReservationLock(activeModalReservationId, "cancelled");
        }
      });

      els.btnConfirmPay.addEventListener("click", () => {
        if (activeModalReservationId) {
          confirmAndPayReservation(activeModalReservationId);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (activeModalReservationId) {
            releaseReservationLock(activeModalReservationId, "cancelled");
          } else if (els.filterDrawer && els.filterDrawer.classList.contains("open")) {
            closeFilterDrawer();
          }
        }
      });
    }

    if (isVendorPortal) {
      // Vendor Store Switcher
    els.vendorPinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const enteredPin = els.vendorAdminPinInput.value.trim();
      const matched = state.vendors.find((v) => v.adminPin === enteredPin);
      if (!matched) {
        showToast(`No store found with Admin PIN "${enteredPin}".`, "error");
        return;
      }
      state.activeVendorId = matched.id;
      saveState(state);
      els.vendorAdminPinInput.value = "";
      els.verifyFeedback.classList.add("hidden");
      renderVendorPortal();
      showToast(`Switched to ${matched.name} (PIN ${matched.adminPin}).`, "info");
    });

    els.demoPinHints.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-switch-vendor-pin]");
      if (!chip) return;
      const pin = chip.getAttribute("data-switch-vendor-pin");
      const matched = state.vendors.find((v) => v.adminPin === pin);
      if (!matched) return;
      state.activeVendorId = matched.id;
      saveState(state);
      els.verifyFeedback.classList.add("hidden");
      renderVendorPortal();
      showToast(`Active store: ${matched.name}`, "info");
    });

    // Create New Store Drawer
    els.btnOpenNewStore.addEventListener("click", () => {
      els.newStorePanel.classList.remove("hidden");
      els.newStoreName.focus();
    });

    els.btnCloseNewStore.addEventListener("click", () => {
      els.newStorePanel.classList.add("hidden");
    });

    els.newStoreForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = els.newStoreName.value.trim();
      const area = els.newStoreArea.value.trim();
      const distanceKm = Number(els.newStoreDistance.value);
      const adminPin = els.newStorePin.value.trim();

      if (!/^\d{4}$/.test(adminPin)) {
        showToast("Admin PIN must be exactly 4 digits.", "error");
        return;
      }
      if (state.vendors.some((v) => v.adminPin === adminPin)) {
        showToast(`Admin PIN ${adminPin} is already used by another store.`, "error");
        return;
      }

      const presetDist = Math.min(MAX_RADIUS_KM, Math.max(0.2, distanceKm || 1.5));
      const activeOrigin =
        gpsState.mode === "gps"
          ? { lat: gpsState.lat, lng: gpsState.lng }
          : PRESET_ORIGIN;
      const coords = synthesizeCoordsAtDistance(
        presetDist,
        state.vendors.length,
        activeOrigin
      );
      const liveDist =
        gpsState.mode === "gps"
          ? Math.max(0.1, haversineKm(gpsState.lat, gpsState.lng, coords.lat, coords.lng))
          : presetDist;

      const newVendor = {
        id: `v-${Date.now()}`,
        name,
        area,
        distanceKm: liveDist,
        presetDistanceKm: presetDist,
        lat: coords.lat,
        lng: coords.lng,
        isSeeded: false,
        categoryFocus: "Bakery & Meals",
        adminPin,
      };

      state.vendors.push(newVendor);
      state.activeVendorId = newVendor.id;
      saveState(state);

      els.newStoreForm.reset();
      els.newStoreDistance.value = "1.8";
      els.newStorePanel.classList.add("hidden");
      renderVendorPortal();
      showToast(`Created ${newVendor.name} (Admin PIN: ${adminPin})!`, "info");
    });

    // Quick List Form Interactions & Stopwatch
    els.quickListForm.addEventListener("focusin", ensureQuickListTimerStarted);
    els.quickListForm.addEventListener("input", () => {
      ensureQuickListTimerStarted();
      updateDiscountPreview();
    });

    els.btnResetListTimer.addEventListener("click", () => {
      resetQuickListTimer();
      showToast("Quick-list stopwatch reset.", "info");
    });

    els.qlQtyMinus.addEventListener("click", () => {
      ensureQuickListTimerStarted();
      const current = parseInt(els.qlQty.value, 10) || 1;
      els.qlQty.value = String(Math.max(1, current - 1));
    });

    els.qlQtyPlus.addEventListener("click", () => {
      ensureQuickListTimerStarted();
      const current = parseInt(els.qlQty.value, 10) || 1;
      els.qlQty.value = String(Math.min(50, current + 1));
    });

    els.presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => applyQuickPreset(btn.dataset.preset));
    });

    els.qlDietVeg.addEventListener("click", () => {
      ensureQuickListTimerStarted();
      setQuickListDietary("Veg");
    });

    els.qlDietNonVeg.addEventListener("click", () => {
      ensureQuickListTimerStarted();
      setQuickListDietary("Non-Veg");
    });

    els.windowButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        ensureQuickListTimerStarted();
        quickListWindowSec = Number(btn.dataset.windowSec);
        els.windowButtons.forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
      });
    });

    els.quickListForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const vendor = getActiveVendor();
      if (!vendor) return;

      const title = els.qlTitle.value.trim();
      const category = els.qlCategory.value;
      const qty = Math.max(1, parseInt(els.qlQty.value, 10) || 1);
      const origPrice = Number(els.qlOrigPrice.value);
      const discPrice = Number(els.qlDiscPrice.value);

      if (!title) {
        showToast("Please enter a surplus bag title.", "error");
        return;
      }
      if (discPrice <= 0 || origPrice <= 0 || discPrice >= origPrice) {
        showToast("Discounted price must be greater than ₹0 and less than Original price.", "error");
        return;
      }

      const elapsedSecRaw =
        quickListStartMs !== null
          ? (performance.now() - quickListStartMs) / 1000
          : 1.5;
      const listTimeSec = Number(Math.max(0.8, elapsedSecRaw).toFixed(1));
      const now = Date.now();

      const newListing = {
        id: `l-${now}`,
        vendorId: vendor.id,
        title,
        category,
        dietary: quickListDietary,
        originalPrice: origPrice,
        discountedPrice: discPrice,
        stock: qty,
        initialStock: qty,
        createdAt: now,
        expiresAt: now + quickListWindowSec * 1000,
        listTimeSec,
        status: "active",
      };

      state.listings.unshift(newListing);
      saveState(state);
      resetQuickListTimer();

      els.lastListFeedback.classList.remove("hidden");
      els.lastListFeedback.textContent =
        listTimeSec <= 30
          ? `Published in ${listTimeSec.toFixed(1)}s — under 30s target!`
          : `Published in ${listTimeSec.toFixed(1)}s`;

      els.qlTitle.value = "";
      renderKpis();
      renderConsumerFeed();
      renderVendorPortal();
      showToast(
        `Listed "${title}" (${qty} bags, ${quickListWindowSec === 10 ? "10s expiry test" : `${quickListWindowSec / 60}m window`})!`,
        "info"
      );
    });

    // Vendor Order Verification (4-digit Pickup PIN)
    els.verifyPinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const vendor = getActiveVendor();
      if (!vendor) return;

      const pin = els.verifyPinInput.value.trim();
      if (!/^\d{4}$/.test(pin)) {
        els.verifyFeedback.className = "verify-feedback error";
        els.verifyFeedback.textContent = "Please enter a valid 4-digit Pickup PIN.";
        els.verifyFeedback.classList.remove("hidden");
        return;
      }

      const matchingActive = state.reservations.find(
        (r) => r.pickupPin === pin && r.status === "confirmed"
      );

      if (!matchingActive) {
        const alreadyCollected = state.reservations.find(
          (r) => r.pickupPin === pin && r.status === "collected"
        );
        els.verifyFeedback.className = "verify-feedback error";
        els.verifyFeedback.textContent = alreadyCollected
          ? `PIN ${pin} was already verified and collected.`
          : `No active pickup found for PIN ${pin}.`;
        els.verifyFeedback.classList.remove("hidden");
        return;
      }

      if (matchingActive.vendorId !== vendor.id) {
        const targetVendor = getVendorById(matchingActive.vendorId);
        els.verifyFeedback.className = "verify-feedback error";
        els.verifyFeedback.textContent = targetVendor
          ? `PIN ${pin} belongs to ${targetVendor.name} (Store PIN: ${targetVendor.adminPin}). Switch store above to verify.`
          : `PIN ${pin} belongs to another store.`;
        els.verifyFeedback.classList.remove("hidden");
        return;
      }

      matchingActive.status = "collected";
      matchingActive.collectedAt = Date.now();
      saveState(state);

      els.verifyPinInput.value = "";
      els.verifyFeedback.className = "verify-feedback success";
      els.verifyFeedback.textContent = `Verified! "${matchingActive.title}" marked as Collected.`;
      els.verifyFeedback.classList.remove("hidden");

      renderKpis();
      renderVendorPortal();
      renderOrders();
      showToast(`Order PIN ${pin} collected! Sell-Through Rate updated.`, "info");
      });
    }

    // Live cross-tab synchronization between Consumer Portal (index.html) and Vendor Portal (vendor.html)
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY_STATE || e.key === STORAGE_KEY_GPS) {
        state = loadState();
        gpsState = loadGpsState();
        applyCityLabels(gpsState.city);
        sweepExpirations();
        updateGpsUi();
        renderKpis();
        renderConsumerFeed();
        renderVendorPortal();
        renderOrders();
      }
    });
  }

  // ==================== AUTH SESSION INTEGRATION ====================
  function updateIdentityDisplay() {
    const hasAuthUser =
      window.SaveBiteAuth &&
      typeof window.SaveBiteAuth.getCurrentUser === "function" &&
      Boolean(window.SaveBiteAuth.getCurrentUser());

    if (els.deviceIdDisplay) {
      els.deviceIdDisplay.textContent = hasAuthUser ? deviceId : "Guest Mode";
    }
    if (els.ordersDeviceId) {
      els.ordersDeviceId.textContent = hasAuthUser ? deviceId : "Guest (Sign In Required)";
    }
  }

  function handleAuthChange(authUser) {
    deviceId =
      window.SaveBiteAuth && typeof window.SaveBiteAuth.getIdentityId === "function"
        ? window.SaveBiteAuth.getIdentityId(guestDeviceId)
        : guestDeviceId;

    updateIdentityDisplay();

    // Auto-create or switch to the vendor's authenticated store if registered in Supabase metadata
    if (isVendorPortal && authUser && authUser.storeName && /^\d{4}$/.test(authUser.adminPin || "")) {
      let store = state.vendors.find(
        (v) => v.ownerUid === authUser.id || v.adminPin === authUser.adminPin
      );
      if (!store) {
        const activeOrigin =
          gpsState.mode === "gps"
            ? { lat: gpsState.lat, lng: gpsState.lng }
            : PRESET_ORIGIN;
        const coords = synthesizeCoordsAtDistance(1.2, state.vendors.length, activeOrigin);
        store = {
          id: `v-auth-${authUser.id.slice(0, 8)}`,
          ownerUid: authUser.id,
          name: authUser.storeName,
          area: authUser.storeArea || gpsState.city || "Local",
          distanceKm: 1.2,
          presetDistanceKm: 1.2,
          lat: coords.lat,
          lng: coords.lng,
          isSeeded: false,
          categoryFocus: "Bakery & Meals",
          adminPin: authUser.adminPin,
        };
        state.vendors.push(store);
      }
      state.activeVendorId = store.id;
      saveState(state);
    }

    renderKpis();
    renderConsumerFeed();
    renderVendorPortal();
    renderOrders();
  }

  // ==================== INIT ====================
  async function init() {
    const portalAttr = document.body.dataset.portal || "login";

    if (portalAttr === "login") {
      if (window.SaveBiteAuth && typeof window.SaveBiteAuth.init === "function") {
        await window.SaveBiteAuth.init({ portal: "login" });
      }
      return;
    }

    if (window.SaveBiteAuth && typeof window.SaveBiteAuth.init === "function") {
      await window.SaveBiteAuth.init({
        portal: portalAttr,
        onAuthChange: handleAuthChange,
      });
      deviceId = window.SaveBiteAuth.getIdentityId(guestDeviceId);
    }

    updateIdentityDisplay();

    sweepExpirations();
    applyCityLabels(gpsState.city);

    if (isConsumerPortal) {
      syncFilterControls();
      updateGpsUi();
      renderConsumerFeed();
      renderOrders();

      // Resume checkout modal automatically if a locked reservation is still active on load
      const now = Date.now();
      const existingLock = state.reservations.find(
        (r) => r.deviceId === deviceId && r.status === "locked" && r.lockExpiresAt > now
      );
      if (existingLock) {
        openCheckoutModal(existingLock.id);
      }

      // Automatically align food service distances with live GPS on load (with preset fallback)
      requestUserGps({ silent: true });
    }

    if (isVendorPortal) {
      updateDiscountPreview();
      renderVendorPortal();
    }

    renderKpis();
    bindEvents();

    if (getSupaClient()) {
      await hydrateStateFromSupabase();
      subscribeSupabaseRealtime();
    }

    setInterval(tickEverySecond, 1000);
  }

  init();
})();
