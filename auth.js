(() => {
  "use strict";

  const STORAGE_KEY_LOCAL_USER = "savebite_local_auth_v1";
  const STORAGE_KEY_GUEST_MODE = "savebite_guest_mode_v1";

  let supabaseClient = null;
  let currentSupabaseUser = null;
  let currentLocalUser = null;
  let portalType = "login"; // "login" | "consumer" | "vendor"
  let selectedRole = "consumer"; // "consumer" | "vendor"
  let activeAuthMode = "signin"; // "signin" | "signup"
  let onAuthChangeCb = null;
  let pendingSuccessCallback = null;

  function readSavedConfig() {
    const fileCfg = window.SAVEBITE_SUPABASE_CONFIG || {};
    const url = (fileCfg.url || "").trim();
    const anonKey = (fileCfg.anonKey || "").trim();
    return { url, anonKey };
  }

  function isConfigured() {
    const { url, anonKey } = readSavedConfig();
    return Boolean(url && anonKey && /^https?:\/\//i.test(url));
  }

  function createClientFromConfig() {
    const { url, anonKey } = readSavedConfig();
    if (!url || !anonKey || !/^https?:\/\//i.test(url)) {
      supabaseClient = null;
      return null;
    }
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      supabaseClient = null;
      return null;
    }
    supabaseClient = window.supabase.createClient(url, anonKey);
    return supabaseClient;
  }

  function loadLocalUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LOCAL_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveLocalUser(userObj) {
    if (!userObj) {
      localStorage.removeItem(STORAGE_KEY_LOCAL_USER);
      currentLocalUser = null;
      return;
    }
    currentLocalUser = userObj;
    localStorage.setItem(STORAGE_KEY_LOCAL_USER, JSON.stringify(userObj));
  }

  function isGuestBrowsing() {
    return localStorage.getItem(STORAGE_KEY_GUEST_MODE) === "1";
  }

  function setGuestBrowsing(enabled) {
    if (enabled) {
      localStorage.setItem(STORAGE_KEY_GUEST_MODE, "1");
    } else {
      localStorage.removeItem(STORAGE_KEY_GUEST_MODE);
    }
  }

  function mapSupabaseUser(supaUser) {
    if (!supaUser) return null;
    const meta = supaUser.user_metadata || {};
    return {
      id: supaUser.id,
      email: supaUser.email || "",
      name:
        meta.full_name ||
        meta.name ||
        (supaUser.email ? supaUser.email.split("@")[0] : "User"),
      role: meta.role || selectedRole || "consumer",
      storeName: meta.store_name || "",
      storeArea: meta.store_area || "",
      adminPin: meta.admin_pin || "",
      provider: "supabase",
    };
  }

  function getCurrentUser() {
    if (currentSupabaseUser) return mapSupabaseUser(currentSupabaseUser);
    if (currentLocalUser) return currentLocalUser;
    return null;
  }

  function buildLocalUser({ email, name, role, storeName = "", storeArea = "", adminPin = "" }) {
    let hash = 2166136261;
    const key = `${role}:${email.toLowerCase()}`;
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const suffix = String((hash >>> 0) % 900000 + 100000);
    return {
      id: `local-${suffix}`,
      email,
      name: name || email.split("@")[0] || "User",
      role,
      storeName,
      storeArea,
      adminPin,
      provider: "local",
    };
  }

  // ==================== SHARED AUTH FORM TEMPLATE ====================
  function buildAuthFormsMarkup(prefix, role) {
    const isVendor = role === "vendor";
    return `
      <div class="auth-mode-tabs" role="tablist">
        <button type="button" class="auth-tab active" data-auth-mode="signin">Sign In</button>
        <button type="button" class="auth-tab" data-auth-mode="signup">Create Account</button>
      </div>

      <div class="auth-forms-container">
        <div class="auth-feedback hidden" id="${prefix}-feedback"></div>

        <!-- Sign In Form -->
        <form id="${prefix}-signin-form" class="auth-form">
          <div class="form-field">
            <label for="${prefix}-signin-email">Email</label>
            <input type="email" id="${prefix}-signin-email" class="text-input" placeholder="you@example.com" required />
          </div>
          <div class="form-field">
            <label for="${prefix}-signin-password">Password</label>
            <input type="password" id="${prefix}-signin-password" class="text-input" placeholder="Enter password" minlength="6" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block" id="${prefix}-signin-submit">
            Sign In as ${isVendor ? "Vendor" : "Customer"}
          </button>
          <div class="auth-divider"><span>or</span></div>
          <button type="button" class="btn btn-outline btn-block" id="${prefix}-google-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 01-2.39 3.62v3.01h3.87c2.26-2.08 3.56-5.15 3.56-8.66z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0012 24z"/>
              <path fill="#FBBC05" d="M5.28 14.29A7.2 7.2 0 014.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 000 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"/>
              <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 001.28 6.61l4 3.1C6.23 6.88 8.88 4.77 12 4.77z"/>
            </svg>
            Continue with Google
          </button>
        </form>

        <!-- Sign Up Form -->
        <form id="${prefix}-signup-form" class="auth-form hidden">
          <div class="form-field">
            <label for="${prefix}-signup-name">Full Name</label>
            <input type="text" id="${prefix}-signup-name" class="text-input" placeholder="e.g., Aarav Sharma" required />
          </div>
          <div class="form-field">
            <label for="${prefix}-signup-email">Email</label>
            <input type="email" id="${prefix}-signup-email" class="text-input" placeholder="you@example.com" required />
          </div>
          <div class="form-field">
            <label for="${prefix}-signup-password">Password (min 6 chars)</label>
            <input type="password" id="${prefix}-signup-password" class="text-input" placeholder="Create password" minlength="6" required />
          </div>
          <div id="${prefix}-vendor-extra" class="${isVendor ? "" : "hidden"}">
            <div class="form-row-2" style="margin-bottom:10px;">
              <div class="form-field">
                <label for="${prefix}-signup-store">Store Name</label>
                <input type="text" id="${prefix}-signup-store" class="text-input" placeholder="e.g., Bandra Bakehouse" ${isVendor ? "required" : ""} />
              </div>
              <div class="form-field">
                <label for="${prefix}-signup-pin">4-Digit Store PIN</label>
                <input type="text" id="${prefix}-signup-pin" class="text-input" maxlength="4" pattern="\\d{4}" placeholder="e.g., 5678" ${isVendor ? "required" : ""} />
              </div>
            </div>
            <div class="form-field">
              <label for="${prefix}-signup-area">Store Area / Locality</label>
              <input type="text" id="${prefix}-signup-area" class="text-input" placeholder="e.g., Bandra West, Mumbai" ${isVendor ? "required" : ""} />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block" id="${prefix}-signup-submit">
            Create ${isVendor ? "Vendor" : "Customer"} Account
          </button>
        </form>
      </div>
    `;
  }

  function showFormFeedback(prefix, msg, isError = false) {
    const box = document.getElementById(`${prefix}-feedback`);
    if (!box) return;
    box.className = `auth-feedback ${isError ? "error" : "success"}`;
    box.textContent = msg;
    box.classList.remove("hidden");
  }

  function setFormMode(container, prefix, mode) {
    activeAuthMode = mode;
    const feedback = document.getElementById(`${prefix}-feedback`);
    if (feedback) feedback.classList.add("hidden");

    container.querySelectorAll("[data-auth-mode]").forEach((t) => {
      t.classList.toggle("active", t.dataset.authMode === mode);
    });

    const signinForm = document.getElementById(`${prefix}-signin-form`);
    const signupForm = document.getElementById(`${prefix}-signup-form`);

    signinForm.classList.toggle("hidden", mode !== "signin");
    signupForm.classList.toggle("hidden", mode !== "signup");
  }

  function updateRoleTextInForms(prefix, role) {
    const isVendor = role === "vendor";
    const signinBtn = document.getElementById(`${prefix}-signin-submit`);
    const signupBtn = document.getElementById(`${prefix}-signup-submit`);
    const extraWrap = document.getElementById(`${prefix}-vendor-extra`);
    const storeInput = document.getElementById(`${prefix}-signup-store`);
    const pinInput = document.getElementById(`${prefix}-signup-pin`);
    const areaInput = document.getElementById(`${prefix}-signup-area`);

    if (signinBtn) signinBtn.textContent = `Sign In as ${isVendor ? "Vendor" : "Customer"}`;
    if (signupBtn) signupBtn.textContent = `Create ${isVendor ? "Vendor" : "Customer"} Account`;
    if (extraWrap) extraWrap.classList.toggle("hidden", !isVendor);
    if (storeInput) storeInput.required = isVendor;
    if (pinInput) pinInput.required = isVendor;
    if (areaInput) areaInput.required = isVendor;
  }

  function routeUserToPortal(user) {
    if (!user) return;
    setGuestBrowsing(false);
    if (portalType === "login") {
      window.location.href = user.role === "vendor" ? "vendor.html" : "consumer.html";
      return;
    }
    if (portalType === "consumer" && user.role === "vendor" && !pendingSuccessCallback) {
      window.location.href = "vendor.html";
      return;
    }
    closeAuthModal();
    notifyAuthChange();
    if (typeof pendingSuccessCallback === "function") {
      const cb = pendingSuccessCallback;
      pendingSuccessCallback = null;
      cb(user);
    }
  }

  function bindAuthFormHandlers(container, prefix) {
    container.querySelectorAll("[data-auth-mode]").forEach((tab) => {
      tab.addEventListener("click", () => setFormMode(container, prefix, tab.dataset.authMode));
    });

    // Sign In submit
    document.getElementById(`${prefix}-signin-form`).addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById(`${prefix}-signin-email`).value.trim();
      const password = document.getElementById(`${prefix}-signin-password`).value;
      const btn = document.getElementById(`${prefix}-signin-submit`);

      if (!isConfigured()) {
        // Local session sign-in fallback when Supabase keys aren't configured yet
        const localUser = buildLocalUser({
          email,
          name: email.split("@")[0],
          role: selectedRole,
          storeName: selectedRole === "vendor" ? "Swaroop Nagar Artisan Bakery" : "",
          adminPin: selectedRole === "vendor" ? "1234" : "",
        });
        saveLocalUser(localUser);
        routeUserToPortal(localUser);
        return;
      }

      if (!supabaseClient) {
        showFormFeedback(prefix, "Supabase SDK unavailable. Check your internet connection.", true);
        return;
      }

      btn.disabled = true;
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          showFormFeedback(prefix, error.message, true);
          return;
        }
        currentSupabaseUser = data.user || (data.session && data.session.user) || null;
        const mapped = mapSupabaseUser(currentSupabaseUser);
        routeUserToPortal(mapped);
      } catch (err) {
        showFormFeedback(prefix, err.message || "Sign in failed.", true);
      } finally {
        btn.disabled = false;
      }
    });

    // Google OAuth
    document.getElementById(`${prefix}-google-btn`).addEventListener("click", async () => {
      if (!isConfigured() || !supabaseClient) {
        showFormFeedback(
          prefix,
          "Add your Supabase URL & anonKey in supabase-config.js to enable Google OAuth.",
          true
        );
        return;
      }
      try {
        const targetRedirect =
          selectedRole === "vendor"
            ? new URL("vendor.html", window.location.href).href
            : new URL("consumer.html", window.location.href).href;
        const { error } = await supabaseClient.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: targetRedirect },
        });
        if (error) showFormFeedback(prefix, error.message, true);
      } catch (err) {
        showFormFeedback(prefix, err.message || "Google OAuth failed.", true);
      }
    });

    // Sign Up submit
    document.getElementById(`${prefix}-signup-form`).addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById(`${prefix}-signup-name`).value.trim();
      const email = document.getElementById(`${prefix}-signup-email`).value.trim();
      const password = document.getElementById(`${prefix}-signup-password`).value;
      const role = selectedRole;

      let storeName = "";
      let storeArea = "";
      let adminPin = "";

      if (role === "vendor") {
        storeName = document.getElementById(`${prefix}-signup-store`).value.trim();
        adminPin = document.getElementById(`${prefix}-signup-pin`).value.trim();
        storeArea = document.getElementById(`${prefix}-signup-area`).value.trim();
        if (!/^\d{4}$/.test(adminPin)) {
          showFormFeedback(prefix, "Store PIN must be exactly 4 digits.", true);
          return;
        }
      }

      if (!isConfigured()) {
        const localUser = buildLocalUser({
          email,
          name,
          role,
          storeName,
          storeArea,
          adminPin,
        });
        saveLocalUser(localUser);
        routeUserToPortal(localUser);
        return;
      }

      if (!supabaseClient) {
        showFormFeedback(prefix, "Supabase SDK unavailable. Check your internet connection.", true);
        return;
      }

      const btn = document.getElementById(`${prefix}-signup-submit`);
      btn.disabled = true;
      const metadata = { role, full_name: name };
      if (role === "vendor") {
        metadata.store_name = storeName;
        metadata.store_area = storeArea;
        metadata.admin_pin = adminPin;
      }

      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: { data: metadata },
        });
        if (error) {
          showFormFeedback(prefix, error.message, true);
          return;
        }
        if (data.session && data.user) {
          currentSupabaseUser = data.user;
          routeUserToPortal(mapSupabaseUser(currentSupabaseUser));
        } else {
          showFormFeedback(
            prefix,
            "Account created! Check your email to confirm your address before signing in."
          );
        }
      } catch (err) {
        showFormFeedback(prefix, err.message || "Account creation failed.", true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  // ==================== MODAL FOR IN-APP SIGN-IN (GUEST RESERVE GATE) ====================
  function ensureAuthModalDom() {
    if (document.getElementById("auth-modal")) return;
    const modalHtml = `
      <div class="modal-backdrop hidden" id="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <div class="modal-card auth-modal-card">
          <div class="modal-header">
            <div>
              <span class="lock-status-pill auth-provider-pill" id="auth-provider-pill">Sign In Required to Reserve</span>
              <h2 id="auth-modal-title">${selectedRole === "vendor" ? "Vendor Account" : "Customer Sign In"}</h2>
            </div>
            <button type="button" class="btn-icon-close" id="btn-close-auth-modal" aria-label="Close login modal">&times;</button>
          </div>
          <div class="modal-body" style="padding-top:0;">
            <div id="modal-auth-mount"></div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", modalHtml);
    const mount = document.getElementById("modal-auth-mount");
    mount.innerHTML = buildAuthFormsMarkup("modal-auth", selectedRole);
    bindAuthFormHandlers(mount, "modal-auth");

    document.getElementById("btn-close-auth-modal").addEventListener("click", closeAuthModal);
    document.getElementById("auth-modal").addEventListener("click", (e) => {
      if (e.target.id === "auth-modal") closeAuthModal();
    });
  }

  function openAuthModal(mode = "signin", { onSuccess = null, reason = "" } = {}) {
    pendingSuccessCallback = onSuccess;
    selectedRole = portalType === "vendor" ? "vendor" : "consumer";
    ensureAuthModalDom();
    updateRoleTextInForms("modal-auth", selectedRole);
    const pill = document.getElementById("auth-provider-pill");
    if (pill) {
      pill.textContent = reason || (isConfigured() ? "Supabase Auth" : "Sign In to Continue");
    }
    const mount = document.getElementById("modal-auth-mount");
    setFormMode(mount, "modal-auth", mode);
    document.getElementById("auth-modal").classList.remove("hidden");
  }

  function closeAuthModal() {
    const modal = document.getElementById("auth-modal");
    if (modal) modal.classList.add("hidden");
  }

  // ==================== FULL-PAGE LOGIN SCREEN ====================
  function initLoginScreen() {
    const mount = document.getElementById("login-screen-mount");
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const requestedRole = params.get("role");
    const forceSwitch = params.get("switch") === "1";

    // Auto-redirect already authenticated users unless switching accounts
    const existing = getCurrentUser();
    if (existing && !forceSwitch) {
      window.location.href = existing.role === "vendor" ? "vendor.html" : "consumer.html";
      return;
    }

    if (requestedRole === "vendor" || requestedRole === "consumer") {
      selectedRole = requestedRole;
    }

    const roleButtons = document.querySelectorAll("[data-login-role]");
    function syncRoleCards() {
      roleButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.loginRole === selectedRole);
      });
      updateRoleTextInForms("page-auth", selectedRole);
    }

    mount.innerHTML = buildAuthFormsMarkup("page-auth", selectedRole);
    bindAuthFormHandlers(mount, "page-auth");
    setFormMode(mount, "page-auth", "signin");
    syncRoleCards();

    roleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedRole = btn.dataset.loginRole;
        syncRoleCards();
      });
    });

    const skipBtn = document.getElementById("btn-skip-signin");
    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        setGuestBrowsing(true);
        window.location.href = "consumer.html";
      });
    }
  }

  // ==================== HEADER STATE & SESSION SYNC ====================
  function renderAuthHeaderState() {
    const btnOpen = document.getElementById("btn-auth-open");
    const btnSignOut = document.getElementById("btn-auth-signout");
    const userBadge = document.getElementById("auth-user-badge");
    const guestBanner = document.getElementById("guest-browse-banner");
    const user = getCurrentUser();

    if (guestBanner) {
      guestBanner.classList.toggle("hidden", Boolean(user));
    }

    if (!btnOpen) return;

    if (user) {
      btnOpen.classList.add("hidden");
      if (btnSignOut) btnSignOut.classList.remove("hidden");
      if (userBadge) {
        userBadge.textContent = `${user.name} (${user.role === "vendor" ? "Vendor" : "Customer"})`;
        userBadge.title = user.email;
        userBadge.classList.remove("hidden");
      }
    } else {
      btnOpen.classList.remove("hidden");
      btnOpen.textContent = "Sign In";
      if (btnSignOut) btnSignOut.classList.add("hidden");
      if (userBadge) userBadge.classList.add("hidden");
    }
  }

  function notifyAuthChange() {
    renderAuthHeaderState();
    if (typeof onAuthChangeCb === "function") {
      onAuthChangeCb(getCurrentUser());
    }
  }

  async function attachSupabaseSession(shouldNotify = true) {
    if (!supabaseClient) {
      currentSupabaseUser = null;
      if (shouldNotify) notifyAuthChange();
      return;
    }
    try {
      const { data } = await supabaseClient.auth.getSession();
      currentSupabaseUser = data && data.session ? data.session.user : null;
      if (shouldNotify) notifyAuthChange();

      supabaseClient.auth.onAuthStateChange((_event, session) => {
        currentSupabaseUser = session ? session.user : null;
        if (shouldNotify) notifyAuthChange();
      });
    } catch {
      currentSupabaseUser = null;
      if (shouldNotify) notifyAuthChange();
    }
  }

  async function signOut({ redirectToLogin = true } = {}) {
    if (supabaseClient) {
      await supabaseClient.auth.signOut().catch(() => {});
    }
    currentSupabaseUser = null;
    saveLocalUser(null);
    setGuestBrowsing(false);
    notifyAuthChange();
    if (redirectToLogin && portalType !== "login") {
      window.location.href = "index.html";
    }
  }

  async function init({ portal = "login", onAuthChange = null } = {}) {
    portalType = portal;
    onAuthChangeCb = onAuthChange;
    selectedRole = portal === "vendor" ? "vendor" : "consumer";

    currentLocalUser = loadLocalUser();
    createClientFromConfig();
    await attachSupabaseSession(false);

    const user = getCurrentUser();

    if (portal === "login") {
      initLoginScreen();
      return;
    }

    // Route guard: ensure app starts from Login Screen unless signed in or browsing as guest
    if (portal === "consumer" && !user && !isGuestBrowsing()) {
      window.location.href = "index.html";
      return;
    }

    if (portal === "vendor" && (!user || user.role !== "vendor")) {
      window.location.href = "index.html?role=vendor&switch=1";
      return;
    }

    const btnOpen = document.getElementById("btn-auth-open");
    const btnSignOut = document.getElementById("btn-auth-signout");
    const btnGuestSignIn = document.getElementById("btn-guest-signin");

    if (btnOpen) {
      btnOpen.addEventListener("click", () =>
        openAuthModal("signin", { reason: "Customer Sign In" })
      );
    }
    if (btnGuestSignIn) {
      btnGuestSignIn.addEventListener("click", () =>
        openAuthModal("signin", { reason: "Sign In to Reserve Bags" })
      );
    }
    if (btnSignOut) {
      btnSignOut.addEventListener("click", () => signOut({ redirectToLogin: true }));
    }

    notifyAuthChange();
  }

  window.SaveBiteAuth = {
    init,
    isConfigured,
    getClient: () => supabaseClient,
    isGuestBrowsing,
    openAuthModal,
    signOut,
    getCurrentUser,
    getIdentityId: (fallbackId) => {
      const user = getCurrentUser();
      if (!user) return fallbackId;
      return `SB-${user.id.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase()}`;
    },
  };
})();
