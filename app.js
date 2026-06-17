// BharaGhor Assam — Production Configuration
const GOOGLE_CLIENT_ID = "1026262999148-66ha22odfm0j6iaprr5ld18muthue4f2.apps.googleusercontent.com";
const GOOGLE_MAPS_API_KEY = ""; // Maps runs in developer mode via domain billing
const ADMIN_EMAIL = "bharaghorassam@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  // Global Application State
  const AppState = {
    user: JSON.parse(localStorage.getItem("bharaghar_user")) || null,
    currentCityFilter: "",
    currentSearchQuery: "",
    currentTypeFilter: "All",
    currentMaxRent: 20000,
    currentVerifiedFilter: false,
    currentGenderFilter: "Any",
    currentAmenitiesFilter: [],
    currentSortOption: "newest",
    map: null,
    mapMarkers: [],
    formMap: null,
    formMarker: null,
    activeListingId: null,
    tempGoogleUser: null
  };

  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }



  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; // Distance in km
  }

  function isLocationInAssam(lat, lng) {
    // Bounding box filter first for quick check
    if (lat < 24.0 || lat > 28.3 || lng < 89.4 || lng > 96.4) {
      return false;
    }

    // Simplified boundary polygon of Assam
    const polygon = [
      [25.95, 89.65],
      [26.35, 89.70],
      [26.60, 89.85],
      [26.85, 90.30],
      [26.90, 91.00],
      [26.95, 91.50],
      [26.92, 92.00],
      [27.05, 92.20],
      [27.20, 92.75],
      [27.35, 93.15],
      [27.30, 93.65],
      [27.45, 94.20],
      [27.70, 94.35],
      [27.85, 95.20],
      [27.95, 96.00],
      [27.85, 96.35],
      [27.40, 96.00],
      [27.05, 95.45],
      [26.80, 94.85],
      [26.50, 94.55],
      [26.25, 94.25],
      [25.80, 93.85],
      [25.40, 93.60],
      [25.20, 93.20],
      [24.45, 93.20],
      [24.15, 93.00],
      [24.10, 92.40],
      [24.60, 92.25],
      [25.05, 92.45],
      [25.10, 92.15],
      [25.25, 91.65],
      [25.35, 90.85],
      [25.15, 89.85],
      [25.45, 89.80],
      [25.80, 89.70]
    ];

    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i][0], yi = polygon[i][1];
      const xj = polygon[j][0], yj = polygon[j][1];
      
      const intersect = ((yi > lng) !== (yj > lng))
          && (lat < (xj - xi) * (lng - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // Cache static DOM elements
  const appView = document.getElementById("app-view");
  const authModal = document.getElementById("auth-modal");
  const authModalClose = document.getElementById("auth-modal-close");
  const googleSigninBtn = document.getElementById("google-signin-btn");
  
  const listRoomModal = document.getElementById("list-room-modal");
  const listRoomClose = document.getElementById("list-room-close");
  const listRoomNavBtn = document.getElementById("list-room-nav-btn");
  const listRoomNavBtnMobile = document.getElementById("list-room-nav-btn-mobile");
  const listRoomForm = document.getElementById("list-room-form");
  
  const roomDetailModal = document.getElementById("room-detail-modal");
  const roomDetailClose = document.getElementById("room-detail-close");
  const roomDetailContentTarget = document.getElementById("room-detail-content-target");

  const mobileMenuTrigger = document.getElementById("mobile-menu-trigger");
  const mobileNavOverlay = document.getElementById("mobile-nav-overlay");
  const mobileMenuClose = document.getElementById("mobile-menu-close");

  const locationModal = document.getElementById("location-modal");
  const btnAllowLocationAccess = document.getElementById("btn-allow-location-access");
  const btnSearchByAreaInstead = document.getElementById("btn-search-by-area-instead");

  function openLocationModal() {
    if (locationModal) {
      locationModal.classList.add("active");
    }
  }

  function closeLocationModal() {
    if (locationModal) {
      locationModal.classList.remove("active");
    }
  }

  if (locationModal) {
    locationModal.addEventListener("click", (e) => {
      if (e.target === locationModal) {
        closeLocationModal();
      }
    });
  }

  if (btnSearchByAreaInstead) {
    btnSearchByAreaInstead.addEventListener("click", () => {
      closeLocationModal();
      window.location.hash = "#/search";
    });
  }

  if (btnAllowLocationAccess) {
    btnAllowLocationAccess.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("Error: Geolocation is not supported by your browser.", "error");
        closeLocationModal();
        window.location.hash = "#/search";
        return;
      }

      btnAllowLocationAccess.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Requesting...`;
      btnAllowLocationAccess.disabled = true;

      navigator.geolocation.getCurrentPosition(
        (position) => {
          btnAllowLocationAccess.innerHTML = "Allow Location Access";
          btnAllowLocationAccess.disabled = false;
          closeLocationModal();

          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          if (!isLocationInAssam(lat, lng)) {
            showToast("Warning: Your location is outside Assam boundaries. Showing general search.", "warning");
            window.location.hash = "#/search";
          } else {
            showToast("Centered on your current location!", "success");
            window.location.hash = `#/search?lat=${lat}&lng=${lng}&zoom=14&search_type=neighborhood`;
          }
        },
        (error) => {
          btnAllowLocationAccess.innerHTML = "Allow Location Access";
          btnAllowLocationAccess.disabled = false;
          closeLocationModal();

          let errMsg = "Unable to retrieve your location.";
          if (error.code === error.PERMISSION_DENIED) {
            errMsg = "Permission denied. Please enable location services or select an area manually.";
          }
          showToast("Error: " + errMsg, "error");
          window.location.hash = "#/search";
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
      );
    });
  }

  let activePopup = null;

  function loadLeafletMap(containerId, center, zoom) {
    const map = L.map(containerId, {
      center: center,
      zoom: zoom,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(map);

    return map;
  }

  // ==================== 1. TOAST SYSTEM ====================
  function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconClass = "fa-solid fa-circle-check";
    if (type === "error") iconClass = "fa-solid fa-circle-xmark";
    if (type === "warning") iconClass = "fa-solid fa-circle-exclamation";
    
    toast.innerHTML = `
      <i class="${iconClass}"></i>
      <div>${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      toast.style.transform = "translateX(120%)";
      toast.style.transition = "transform 0.3s ease-in";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // ==================== 2. ROUTER & VIEW RENDERING ====================
  const routes = {
    "/": renderHome,
    "/search": renderSearch,
    "/about": renderAbout,
    "/contact": renderContact,
    "/blog": renderBlog,
    "/privacy": renderPrivacy,
    "/terms": renderTerms,
    "/my-listings": renderMyListings,
    "/admin": renderAdminPanel
  };

  // User Profile Header Render
  function renderUserMenu() {
    const desktopContainer = document.getElementById("user-menu-desktop");
    const mobileContainer = document.getElementById("user-menu-mobile");
    
    if (!desktopContainer || !mobileContainer) return;
    
    if (AppState.user) {
      const isOwner = AppState.user.role === "Owner";
      
      desktopContainer.innerHTML = isOwner ? `
        <div class="header-profile-dropdown">
          <button class="btn btn-secondary profile-trigger-btn" id="profile-dropdown-trigger">
            <i class="fa-solid fa-user-circle"></i> <span class="profile-name-span">${AppState.user.name.split(' ')[0]}</span> <i class="fa-solid fa-chevron-down" style="font-size: 0.75rem;"></i>
          </button>
          <div class="profile-dropdown-menu" id="profile-dropdown-menu">
            <a href="#/my-listings" class="dropdown-item"><i class="fa-solid fa-list-check"></i> My Listings</a>
            <button class="dropdown-item w-100 text-left" id="dropdown-list-room"><i class="fa-solid fa-plus"></i> List a Room</button>
            <button class="dropdown-item w-100 text-left" id="dropdown-switch-seeker"><i class="fa-solid fa-magnifying-glass-location"></i> Switch to Seeker</button>
            ${AppState.user.email === ADMIN_EMAIL ? `<a href="#/admin" class="dropdown-item" style="color: var(--accent);"><i class="fa-solid fa-shield-halved"></i> Admin Panel</a>` : ""}
            <hr class="dropdown-divider">
            <button class="dropdown-item w-100 text-left logout-btn" id="dropdown-signout"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
          </div>
        </div>
      ` : `
        <div class="header-profile-dropdown">
          <button class="btn btn-secondary profile-trigger-btn" id="profile-dropdown-trigger">
            <i class="fa-solid fa-user-circle"></i> <span class="profile-name-span">${AppState.user.name.split(' ')[0]}</span> <i class="fa-solid fa-chevron-down" style="font-size: 0.75rem;"></i>
          </button>
          <div class="profile-dropdown-menu" id="profile-dropdown-menu">
            <a href="#/search" class="dropdown-item"><i class="fa-solid fa-magnifying-glass"></i> Find Rooms</a>
            <button class="dropdown-item w-100 text-left" id="dropdown-switch-owner"><i class="fa-solid fa-house-laptop"></i> Switch to Owner</button>
            <hr class="dropdown-divider">
            <button class="dropdown-item w-100 text-left logout-btn" id="dropdown-signout"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
          </div>
        </div>
      `;
      
      mobileContainer.innerHTML = isOwner ? `
        <div class="mobile-user-profile-info" style="display: flex; align-items: center; gap: 12px; padding: 16px 0; border-top: 1px solid var(--border-color); margin-top: 16px;">
          <div class="mobile-avatar" style="font-size: 2.2rem; color: var(--accent);"><i class="fa-solid fa-user-circle"></i></div>
          <div class="mobile-user-details" style="display: flex; flex-direction: column;">
            <span class="name" style="font-weight: 600; font-size: 0.95rem;">${AppState.user.name}</span>
            <span class="email" style="font-size: 0.8rem; color: var(--text-muted);">${AppState.user.email}</span>
          </div>
        </div>
        <a href="#/my-listings" class="mobile-nav-item"><i class="fa-solid fa-list-check"></i> My Listings</a>
        <button class="mobile-nav-item" id="mobile-switch-seeker" style="color: var(--accent);"><i class="fa-solid fa-magnifying-glass-location"></i> Switch to Seeker Mode</button>
        <button class="mobile-nav-item logout-btn" id="mobile-signout" style="color: var(--error);"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
      ` : `
        <div class="mobile-user-profile-info" style="display: flex; align-items: center; gap: 12px; padding: 16px 0; border-top: 1px solid var(--border-color); margin-top: 16px;">
          <div class="mobile-avatar" style="font-size: 2.2rem; color: var(--accent);"><i class="fa-solid fa-user-circle"></i></div>
          <div class="mobile-user-details" style="display: flex; flex-direction: column;">
            <span class="name" style="font-weight: 600; font-size: 0.95rem;">${AppState.user.name}</span>
            <span class="email" style="font-size: 0.8rem; color: var(--text-muted);">${AppState.user.email}</span>
          </div>
        </div>
        <a href="#/search" class="mobile-nav-item"><i class="fa-solid fa-magnifying-glass"></i> Find Rooms</a>
        <button class="mobile-nav-item" id="mobile-switch-owner" style="color: var(--accent);"><i class="fa-solid fa-house-laptop"></i> Switch to Owner Mode</button>
        <button class="mobile-nav-item logout-btn" id="mobile-signout" style="color: var(--error);"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
      `;
      
      // Toggle Dropdown menu
      const trigger = document.getElementById("profile-dropdown-trigger");
      const menu = document.getElementById("profile-dropdown-menu");
      if (trigger && menu) {
        trigger.addEventListener("click", (e) => {
          e.stopPropagation();
          menu.classList.toggle("active");
        });
      }
      
      // List a room from dropdown
      const listBtn = document.getElementById("dropdown-list-room");
      if (listBtn) {
        listBtn.addEventListener("click", () => {
          menu.classList.remove("active");
          triggerListRoomFlow();
        });
      }

      // Switch roles listeners
      const switchOwnerBtn = document.getElementById("dropdown-switch-owner");
      const switchSeekerBtn = document.getElementById("dropdown-switch-seeker");
      const mobileSwitchOwnerBtn = document.getElementById("mobile-switch-owner");
      const mobileSwitchSeekerBtn = document.getElementById("mobile-switch-seeker");

      if (switchOwnerBtn) {
        switchOwnerBtn.addEventListener("click", () => {
          menu.classList.remove("active");
          switchUserRole("Owner");
        });
      }
      if (switchSeekerBtn) {
        switchSeekerBtn.addEventListener("click", () => {
          menu.classList.remove("active");
          switchUserRole("Seeker");
        });
      }
      if (mobileSwitchOwnerBtn) {
        mobileSwitchOwnerBtn.addEventListener("click", () => {
          mobileNavOverlay.classList.remove("active");
          switchUserRole("Owner");
        });
      }
      if (mobileSwitchSeekerBtn) {
        mobileSwitchSeekerBtn.addEventListener("click", () => {
          mobileNavOverlay.classList.remove("active");
          switchUserRole("Seeker");
        });
      }
      
      // Sign out
      const handleSignOut = () => {
        if (typeof firebase !== "undefined" && firebase.auth) {
          firebase.auth().signOut().then(() => {
            AppState.user = null;
            localStorage.removeItem("bharaghar_user");
            renderUserMenu();
            showToast("Signed out successfully", "success");
            window.location.hash = "#/";
          }).catch(err => {
            console.error("Error signing out:", err);
            showToast("Sign out failed.", "error");
          });
        } else {
          AppState.user = null;
          localStorage.removeItem("bharaghar_user");
          renderUserMenu();
          showToast("Signed out successfully", "success");
          window.location.hash = "#/";
        }
      };
      
      const logoutBtnDesktop = document.getElementById("dropdown-signout");
      const logoutBtnMobile = document.getElementById("mobile-signout");
      if (logoutBtnDesktop) logoutBtnDesktop.addEventListener("click", handleSignOut);
      if (logoutBtnMobile) {
        logoutBtnMobile.addEventListener("click", () => {
          mobileNavOverlay.classList.remove("active");
          handleSignOut();
        });
      }
      
    } else {
      desktopContainer.innerHTML = '';
      mobileContainer.innerHTML = '';
    }
  }

  // Global click listener to close profile dropdown
  document.addEventListener("click", () => {
    const menu = document.getElementById("profile-dropdown-menu");
    if (menu) menu.classList.remove("active");
  });

  function router() {
    const hash = window.location.hash || "#/";
    
    // Close mobile menu if active
    mobileNavOverlay.classList.remove("active");
    
    // Close active modals on route changes (to prevent modals from staying open on navigating back)
    if (listRoomModal) listRoomModal.classList.remove("active");
    const editRoomModalEl = document.getElementById("edit-room-modal");
    if (editRoomModalEl) editRoomModalEl.classList.remove("active");
    if (authModal) authModal.classList.remove("active");

    // Extract base path and query parameters
    let path = hash;
    let queryParams = {};
    
    if (hash.includes("?")) {
      const parts = hash.split("?");
      path = parts[0];
      const queryStr = parts[1];
      const params = new URLSearchParams(queryStr);
      for (const [key, value] of params.entries()) {
        queryParams[key] = value;
      }
    }

    // Ensure header and footer are visible
    const headerEl = document.querySelector(".main-header");
    const footerEl = document.querySelector(".main-footer");
    if (headerEl) headerEl.style.display = "block";
    if (footerEl) footerEl.style.display = "block";

    // Role-based route guard
    if (AppState.user && AppState.user.role === "Seeker" && path === "#/my-listings") {
      showToast("Access Denied: Room seekers cannot manage listings.", "warning");
      window.location.hash = "#/search";
      return;
    }
    
    // Highlight active link in navbar
    document.querySelectorAll(".nav-link").forEach(link => {
      const linkHash = link.getAttribute("href");
      if (linkHash && linkHash.split("?")[0] === path) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });

    const viewFn = routes[path.substring(1)] || renderHome;
    
    // Reset page view scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
    
    viewFn(queryParams);

    // Initial load check for dynamic user profile
    renderUserMenu();

    // If query has direct listing id, trigger room detail modal immediately, else close detail modal
    if (queryParams.id) {
      setTimeout(() => {
        showRoomDetails(queryParams.id);
      }, 350);
    } else {
      closeRoomDetails(true);
    }
  }

  window.addEventListener("hashchange", router);
  // Initial routing triggers
  setTimeout(router, 100);

  // ==================== 3. VIEW ACTIONS: HOMEPAGE ====================
  function renderHome(params) {
    appView.innerHTML = `
      <div class="view-wrapper">
        <!-- Hero Section -->
        <section class="hero-section">
          <span class="hero-tag"><i class="fa-solid fa-fire-flame-curved"></i> Zero Brokerage Room Finder</span>
          <h1 class="hero-title">BharaGhor চাই আছা?<br><span style="color: var(--accent);">এতিয়াই পাবা।</span></h1>
          <p class="hero-subtitle">broker নাই, commission নাই। মেপখন খোলক — ওচৰৰ কোঠাবোৰ চাওক আৰু পোনপটীয়াকৈ মালিকক কল কৰক।</p>
          
          <!-- Interactive Search Box -->
          <div class="home-search-wrapper">
            <div class="home-search-box">
              <i class="fa-solid fa-magnifying-glass search-icon-inside"></i>
              <input type="text" class="home-search-input" id="home-search-input" placeholder="Search by area e.g. Jalukbari, Ganeshguri..." autocomplete="off">
              <button class="home-search-btn" id="home-search-submit">Search</button>
            </div>
            <!-- Suggestions Popover -->
            <div class="autocomplete-popover" id="home-autocomplete-popover"></div>
          </div>

          <div class="hero-actions-row">
            <button id="btn-find-nearby-rooms" class="btn btn-primary hero-btn-primary">Find Rooms Near You <i class="fa-solid fa-arrow-right" style="margin-left: 4px;"></i></button>
            <button id="cta-list-room-btn-home" class="btn btn-secondary hero-btn-secondary">List Your Room <i class="fa-solid fa-plus" style="margin-left: 4px;"></i></button>
          </div>
        </section>

        <!-- Cities grid section -->
        <section class="cities-section">
          <div class="section-header" style="justify-content: center; text-align: center; flex-direction: column; align-items: center; gap: 8px;">
            <div class="section-title-wrap" style="text-align: center;">
              <h2>Expanding Across Assam</h2>
              <p>Currently active in 8 districts across Assam</p>
            </div>
          </div>

          <div class="cities-grid" id="cities-grid-target">
            <!-- Cities loaded dynamically -->
          </div>
          <div class="text-center mt-4" style="text-align: center;">
            <button id="see-more-districts-btn" class="btn bg-transparent border-0 accent-text" style="background: transparent; border: none; cursor: pointer; font-weight: 600; color: var(--accent); display: flex; align-items: center; gap: 6px; margin: 0 auto;">
              See more <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </section>

        <!-- How it works Toggleable tab -->
        <section class="how-it-works-section">
          <div class="how-it-works-container">
            <div class="section-title-wrap text-center mb-4" style="text-align: center;">
              <h2>How It Works</h2>
              <p class="mb-3">Whether you have a room to give or a room to find</p>
            </div>

            <div class="toggle-tab-container">
              <button class="toggle-tab-btn active" id="btn-tab-seeker">I need a room</button>
              <button class="toggle-tab-btn" id="btn-tab-owner">I have a room</button>
            </div>

            <div class="steps-grid" id="steps-grid-target">
              <!-- Steps loaded dynamically based on active tab -->
            </div>

            <!-- Custom badges grid matching the screenshot -->
            <div class="how-it-works-badges-grid">
              <div class="hw-badge">Broker-অক বিদায় জনাওক</div>
              <div class="hw-badge">পোনপটীয়াকৈ মালিকৰ সৈতে কথা পাতক</div>
              <div class="hw-badge">নিজৰ বাজেটত ভাড়াঘৰ বিচাৰক</div>
              <div class="hw-badge">উচৰতে সহজে ভাড়াঘৰ বিচাৰি পাওক</div>
              <div class="hw-badge">কোনো অতিৰিক্ত কমিচন নাই</div>
              <div class="hw-badge">পোনপটীয়া যোগাযোগ</div>
              <div class="hw-badge">সুৰক্ষিত আৰু Owner-verified বিজ্ঞাপন</div>
              <div class="hw-badge">ভাড়াঘৰ সলনি কৰা এতিয়া সহজ</div>
            </div>
          </div>
        </section>

        <!-- Find Us On section matching the screenshot -->
        <section class="find-us-on-section" style="padding: 60px 24px; text-align: center; border-top: 1px solid var(--border-color); background-color: var(--bg-primary);">
          <h2 style="font-size: 1.8rem; margin-bottom: 24px; font-weight: 700; color: var(--text-main);">Find us on</h2>
          <a href="https://instagram.com/thezombie._.d" target="_blank" class="btn btn-secondary btn-icon-only" style="border-radius: 12px; width: 52px; height: 52px; display: inline-flex; align-items: center; justify-content: center; border-color: var(--border-color); background-color: var(--bg-secondary);">
            <i class="fa-brands fa-instagram" style="font-size: 1.5rem; color: #8E8E93;"></i>
          </a>
        </section>
      </div>
    `;

    // Load cities grid with toggle support (show 4 initially, see more expands)
    const citiesGridTarget = document.getElementById("cities-grid-target");
    const seeMoreBtn = document.getElementById("see-more-districts-btn");
    const cities = RoomData.getCities();
    let isExpanded = false;

    function renderDistrictsGrid() {
      const visibleCities = isExpanded ? cities : cities.slice(0, 4);
      
      citiesGridTarget.innerHTML = visibleCities.map(city => `
        <div class="district-badge-card animate-zoom" data-city="${city.name}" style="border-radius: 50px; padding: 10px 24px; display: inline-flex; align-items: center; gap: 8px; justify-content: center; background-color: var(--bg-secondary); border: 1px solid var(--border-color); cursor: pointer;">
          <i class="fa-solid fa-location-dot" style="color: var(--accent);"></i>
          <span class="district-name-text" style="font-size: 0.95rem; font-weight: 500; font-family: var(--font-heading); color: var(--text-main);">${city.name}</span>
        </div>
      `).join("");

      // Bind click events
      citiesGridTarget.querySelectorAll(".district-badge-card").forEach(card => {
        card.addEventListener("click", () => {
          const cityName = card.getAttribute("data-city");
          window.location.hash = `#/search?city=${encodeURIComponent(cityName)}`;
        });
      });
    }

    renderDistrictsGrid();

    seeMoreBtn.addEventListener("click", () => {
      isExpanded = !isExpanded;
      renderDistrictsGrid();
      if (isExpanded) {
        seeMoreBtn.innerHTML = `See less <i class="fa-solid fa-arrow-left" style="margin-left: 6px;"></i>`;
      } else {
        seeMoreBtn.innerHTML = `See more <i class="fa-solid fa-arrow-right" style="margin-left: 6px;"></i>`;
        document.querySelector(".cities-section").scrollIntoView({ behavior: "smooth" });
      }
    });

    // Setup How It Works Toggle Tabs
    const stepsGridTarget = document.getElementById("steps-grid-target");
    const btnTabSeeker = document.getElementById("btn-tab-seeker");
    const btnTabOwner = document.getElementById("btn-tab-owner");

    const seekerSteps = [
      { num: "01", icon: "fa-solid fa-magnifying-glass", title: "Find rooms near you", desc: "Tap a button to see all available rooms in your area — like Kothrud or Hadapsar." },
      { num: "02", icon: "fa-solid fa-map-location-dot", title: "See rooms on the map", desc: "Each pin shows rent, room type, and distance. Tap to see full details." },
      { num: "03", icon: "fa-solid fa-phone-volume", title: "Call the owner directly", desc: "No broker, no hidden charges. Owner's number is right there — just one call." }
    ];

    const ownerSteps = [
      { num: "01", icon: "fa-solid fa-pen-to-square", title: "List Your Room Free", desc: "Enter room title, monthly rent, deposit amount, and location details." },
      { num: "02", icon: "fa-solid fa-map-pin", title: "Select Map Coordinates", desc: "Pick your location coordinates on our interactive map selector." },
      { num: "03", icon: "fa-solid fa-bell", title: "Get Tenant Calls Direct", desc: "Submit listings instantly. Interested students or bachelors call you directly." }
    ];

    function renderSteps(steps) {
      stepsGridTarget.innerHTML = steps.map(step => `
        <div class="step-card">
          <div class="step-num">${step.num}</div>
          <div class="step-icon"><i class="${step.icon}"></i></div>
          <h3>${step.title}</h3>
          <p>${step.desc}</p>
        </div>
      `).join("");
    }

    // Default step state
    renderSteps(seekerSteps);

    btnTabSeeker.addEventListener("click", () => {
      btnTabSeeker.classList.add("active");
      btnTabOwner.classList.remove("active");
      renderSteps(seekerSteps);
    });

    btnTabOwner.addEventListener("click", () => {
      btnTabOwner.classList.add("active");
      btnTabSeeker.classList.remove("active");
      renderSteps(ownerSteps);
    });

    // Home Autocomplete Setup
    const homeSearchInput = document.getElementById("home-search-input");
    const homeAutocomplete = document.getElementById("home-autocomplete-popover");
    const homeSearchSubmit = document.getElementById("home-search-submit");

    homeSearchInput.addEventListener("input", (e) => {
      const text = e.target.value.trim().toLowerCase();
      if (!text) {
        homeAutocomplete.classList.remove("active");
        return;
      }

      // Filter from RoomData.getSearchIndex()
      const searchIndex = RoomData.getSearchIndex();
      const matches = searchIndex.filter(item => 
        item.name.toLowerCase().includes(text) || 
        item.city.toLowerCase().includes(text)
      );

      if (matches.length === 0) {
        homeAutocomplete.innerHTML = `
          <div class="autocomplete-group-title">Suggestions</div>
          <div class="autocomplete-item">
            <i class="fa-solid fa-circle-question"></i>
            <span class="autocomplete-item-main">No area found. Search in general search.</span>
          </div>
        `;
        homeAutocomplete.classList.add("active");
        return;
      }

      let html = "";
      
      const districts = matches.filter(m => m.type === "district").slice(0, 3);
      const colleges = matches.filter(m => m.type === "college").slice(0, 4);
      const neighborhoods = matches.filter(m => m.type === "neighborhood").slice(0, 5);

      if (districts.length > 0) {
        html += `<div class="autocomplete-group-title">Cities</div>`;
        districts.forEach(d => {
          html += `
            <div class="autocomplete-item" data-type="district" data-value="${d.name}" data-lat="${d.coords[0]}" data-lng="${d.coords[1]}">
              <i class="fa-solid fa-city"></i>
              <span class="autocomplete-item-main">${d.name}</span>
              <span class="autocomplete-item-sub">India</span>
            </div>
          `;
        });
      }

      if (colleges.length > 0) {
        html += `<div class="autocomplete-group-title">Colleges & Universities</div>`;
        colleges.forEach(c => {
          html += `
            <div class="autocomplete-item" data-type="college" data-value="${c.name}" data-city="${c.city}" data-lat="${c.coords[0]}" data-lng="${c.coords[1]}">
              <i class="fa-solid fa-graduation-cap"></i>
              <span class="autocomplete-item-main">${c.name}</span>
              <span class="autocomplete-item-sub">${c.city}</span>
            </div>
          `;
        });
      }

      if (neighborhoods.length > 0) {
        html += `<div class="autocomplete-group-title">Popular Areas</div>`;
        neighborhoods.forEach(n => {
          html += `
            <div class="autocomplete-item" data-type="neighborhood" data-value="${n.name}" data-city="${n.city}" data-lat="${n.coords[0]}" data-lng="${n.coords[1]}">
              <i class="fa-solid fa-location-arrow"></i>
              <span class="autocomplete-item-main">${n.name}</span>
              <span class="autocomplete-item-sub">${n.city}, India</span>
            </div>
          `;
        });
      }

      homeAutocomplete.innerHTML = html;
      homeAutocomplete.classList.add("active");

      // Bind autocomplete item click
      homeAutocomplete.querySelectorAll(".autocomplete-item").forEach(item => {
        item.addEventListener("click", () => {
          const type = item.getAttribute("data-type");
          const val = item.getAttribute("data-value");
          const lat = item.getAttribute("data-lat");
          const lng = item.getAttribute("data-lng");
          
          if (type === "district") {
            window.location.hash = `#/search?city=${encodeURIComponent(val)}&lat=${lat}&lng=${lng}&zoom=13&search_type=district`;
          } else if (type === "college") {
            const city = item.getAttribute("data-city");
            window.location.hash = `#/search?city=${encodeURIComponent(city)}&query=${encodeURIComponent(val)}&lat=${lat}&lng=${lng}&zoom=15&search_type=college`;
          } else {
            const city = item.getAttribute("data-city");
            window.location.hash = `#/search?city=${encodeURIComponent(city)}&query=${encodeURIComponent(val)}&lat=${lat}&lng=${lng}&zoom=14&search_type=neighborhood`;
          }
          homeAutocomplete.classList.remove("active");
        });
      });
    });

    // Close autocomplete popover on outside click
    document.addEventListener("click", (e) => {
      if (!homeSearchInput.contains(e.target) && !homeAutocomplete.contains(e.target)) {
        homeAutocomplete.classList.remove("active");
      }
    });

    // Submit button trigger redirect
    function executeHomeSearch() {
      const val = homeSearchInput.value.trim();
      if (val) {
        window.location.hash = `#/search?query=${encodeURIComponent(val)}`;
      } else {
        window.location.hash = `#/search`;
      }
    }
    homeSearchSubmit.addEventListener("click", executeHomeSearch);
    homeSearchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") executeHomeSearch();
    });

    // Setup direct list room CTA links
    const listBtnHome = document.getElementById("cta-list-room-btn-home");
    if (listBtnHome) {
      listBtnHome.addEventListener("click", () => {
        triggerListRoomFlow();
      });
    }

    // Setup find nearby rooms click listener
    const findNearbyBtn = document.getElementById("btn-find-nearby-rooms");
    if (findNearbyBtn) {
      findNearbyBtn.addEventListener("click", () => {
        openLocationModal();
      });
    }
  }

  // ==================== 4. VIEW ACTIONS: SEARCH & MAP VIEW ====================
  function renderSearch(params) {
    // Sync filters from URL params
    AppState.currentCityFilter = params.city || "";
    AppState.currentSearchQuery = params.query || "";
    AppState.currentTypeFilter = "All";
    AppState.currentMaxRent = 20000;
    AppState.currentVerifiedFilter = false;
    AppState.currentGenderFilter = "Any";
    AppState.currentAmenitiesFilter = [];
    AppState.searchType = params.search_type || "";

    // Custom coordinates from search index suggestion selection
    AppState.customLat = params.lat ? parseFloat(params.lat) : null;
    AppState.customLng = params.lng ? parseFloat(params.lng) : null;
    AppState.customZoom = params.zoom ? parseInt(params.zoom) : null;

    // If query maps directly to a neighborhood, let's store it
    const neighborhoodFilter = params.neighborhood || "";

    appView.innerHTML = `
      <div class="view-wrapper search-view-container">
        <!-- Sidebar room listings panel -->
        <aside class="search-sidebar" id="search-sidebar">
          <div class="sidebar-filter-section">
            <div class="search-bar-mini" style="position: relative;">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" id="mini-search-input" placeholder="Search by area, title..." value="${AppState.currentSearchQuery || AppState.currentCityFilter}" autocomplete="off">
              <!-- Mini Suggestions Popover -->
              <div class="autocomplete-popover" id="mini-autocomplete-popover" style="top: 100%; left: 0; right: 0; z-index: 100;"></div>
            </div>
            
            <div class="filters-row">
              <div class="filter-dropdown-wrap">
                <select class="filter-select" id="filter-city">
                  <option value="">All Assam</option>
                  <!-- Cities populated dynamically -->
                </select>
              </div>

              <div class="filter-dropdown-wrap">
                <select class="filter-select" id="filter-type">
                  <option value="All">All Types</option>
                  <option value="Room">Single Room</option>
                  <option value="Flat">Flat / Apt</option>
                  <option value="PG">Paying Guest</option>
                </select>
              </div>

              <div class="filter-range-panel">
                <span>Max Rent: <strong id="rent-val">₹20K</strong></span>
                <input type="range" id="filter-rent" min="1000" max="20000" step="500" value="20000">
              </div>
            </div>

            <!-- Enhanced filters (Gender + Sort) -->
            <div class="filters-row mt-2" style="margin-top: 12px; display: flex; gap: 12px;">
              <div class="filter-dropdown-wrap">
                <select class="filter-select" id="filter-gender">
                  <option value="Any">All Tenants</option>
                  <option value="Male">Boys Only</option>
                  <option value="Female">Girls Only</option>
                  <option value="Family">Families Only</option>
                </select>
              </div>
              <div class="filter-dropdown-wrap">
                <select class="filter-select" id="filter-sort">
                  <option value="distance" id="sort-distance-opt" style="display: none;">Proximity: Closest First</option>
                  <option value="newest">Newest First</option>
                  <option value="rent-asc">Rent: Low to High</option>
                  <option value="rent-desc">Rent: High to Low</option>
                </select>
              </div>
            </div>

            <!-- Amenities filter checkboxes -->
            <div class="amenities-filter-row mt-3" style="margin-top: 16px; border-top: 1px solid var(--border-color); padding-top: 12px;">
              <span class="muted-text" style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 8px;">Filter by Amenities:</span>
              <div class="amenity-checkbox-flex" style="display: flex; flex-wrap: wrap; gap: 12px;">
                <label class="checkbox-container" style="font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 6px;">
                  <input type="checkbox" class="filter-amenity" value="Wifi"> Wifi
                </label>
                <label class="checkbox-container" style="font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 6px;">
                  <input type="checkbox" class="filter-amenity" value="Water Supply 24/7"> 24/7 Water
                </label>
                <label class="checkbox-container" style="font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 6px;">
                  <input type="checkbox" class="filter-amenity" value="Two Wheeler Parking"> Parking
                </label>
                <label class="checkbox-container" style="font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 6px;">
                  <input type="checkbox" class="filter-amenity" value="Food Included"> Food
                </label>
              </div>
            </div>
          </div>

          <div class="sidebar-listings-list">
            <div class="listings-header">
              <div class="listings-count-label">Showing <span id="listings-count">0</span> Rooms in Assam</div>
              <div class="checkbox-container">
                <input type="checkbox" id="filter-verified"> Verified Only
              </div>
            </div>

            <!-- List targets -->
            <div id="listings-cards-target"></div>
          </div>
        </aside>

        <!-- Right Leaflet Map interface -->
        <section class="search-map-container" id="search-map-container">
          <div id="search-map"></div>
        </section>

        <!-- Mobile view switcher CTA -->
        <button id="map-view-toggle-btn" class="btn btn-primary map-view-toggle-btn">
          <i class="fa-solid fa-map"></i> View Map
        </button>
      </div>
    `;

    // Populate City options in filter
    const filterCity = document.getElementById("filter-city");
    const cities = RoomData.getCities();
    cities.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = c.name;
      if (c.name === AppState.currentCityFilter) opt.selected = true;
      filterCity.appendChild(opt);
    });

    const sortSelect = document.getElementById("filter-sort");
    const distanceOpt = document.getElementById("sort-distance-opt");
    if (AppState.customLat && AppState.customLng && (AppState.searchType === "college" || AppState.searchType === "neighborhood")) {
      if (distanceOpt) distanceOpt.style.display = "block";
      AppState.currentSortOption = "distance";
      if (sortSelect) sortSelect.value = "distance";
    } else {
      if (distanceOpt) distanceOpt.style.display = "none";
      AppState.currentSortOption = "newest";
      if (sortSelect) sortSelect.value = "newest";
    }

    // Mobile map toggling behavior
    const mapToggleBtn = document.getElementById("map-view-toggle-btn");
    const searchSidebar = document.getElementById("search-sidebar");
    const searchMapContainer = document.getElementById("search-map-container");

    let isShowingMapOnMobile = false;

    mapToggleBtn.addEventListener("click", () => {
      isShowingMapOnMobile = !isShowingMapOnMobile;
      if (isShowingMapOnMobile) {
        searchSidebar.classList.add("hidden-mobile");
        searchMapContainer.classList.add("active-mobile");
        mapToggleBtn.innerHTML = `<i class="fa-solid fa-list"></i> View Listings`;
        // Refresh Leaflet map container size
        if (AppState.map) {
          setTimeout(() => AppState.map.invalidateSize(), 100);
        }
      } else {
        searchSidebar.classList.remove("hidden-mobile");
        searchMapContainer.classList.remove("active-mobile");
        mapToggleBtn.innerHTML = `<i class="fa-solid fa-map"></i> View Map`;
      }
    });

    // Initialize Search Map
    initializeSearchMap();

    // Render listings IMMEDIATELY — don't wait for Google Maps
    // Map will add markers once it loads, but cards show right away
    updateFilteredListings(false);

    // Setup Filter Listeners
    const miniSearch = document.getElementById("mini-search-input");
    const miniAutocomplete = document.getElementById("mini-autocomplete-popover");
    const filterType = document.getElementById("filter-type");
    const filterRent = document.getElementById("filter-rent");
    const rentVal = document.getElementById("rent-val");
    const filterVerified = document.getElementById("filter-verified");
    const filterGender = document.getElementById("filter-gender");
    const filterSort = document.getElementById("filter-sort");

    // Pre-populate filters based on queries
    if (neighborhoodFilter) {
      miniSearch.value = neighborhoodFilter;
      AppState.currentSearchQuery = neighborhoodFilter;
    }

    miniSearch.addEventListener("input", (e) => {
      const text = e.target.value.trim().toLowerCase();
      AppState.currentSearchQuery = text;
      
      if (!text) {
        miniAutocomplete.classList.remove("active");
        AppState.customLat = null;
        AppState.customLng = null;
        AppState.searchType = "";
        
        const distanceOpt = document.getElementById("sort-distance-opt");
        const sortSelect = document.getElementById("filter-sort");
        if (distanceOpt) distanceOpt.style.display = "none";
        if (AppState.currentSortOption === "distance") {
          AppState.currentSortOption = "newest";
          if (sortSelect) sortSelect.value = "newest";
        }
        
        updateFilteredListings();
        return;
      }

      // Filter from RoomData.getSearchIndex()
      const searchIndex = RoomData.getSearchIndex();
      const matches = searchIndex.filter(item => 
        item.name.toLowerCase().includes(text) || 
        item.city.toLowerCase().includes(text)
      );

      if (matches.length === 0) {
        miniAutocomplete.classList.remove("active");
        AppState.customLat = null;
        AppState.customLng = null;
        updateFilteredListings();
        return;
      }

      // Render autocomplete suggestions
      let html = "";
      const districts = matches.filter(m => m.type === "district").slice(0, 2);
      const colleges = matches.filter(m => m.type === "college").slice(0, 3);
      const neighborhoods = matches.filter(m => m.type === "neighborhood").slice(0, 3);

      if (districts.length > 0) {
        html += `<div class="autocomplete-group-title" style="padding: 8px 12px 4px; font-size: 0.7rem;">Districts & Cities</div>`;
        districts.forEach(d => {
          html += `
            <div class="autocomplete-item mini-suggest-item" data-type="district" data-value="${d.name}" data-lat="${d.coords[0]}" data-lng="${d.coords[1]}" style="padding: 8px 12px; font-size: 0.85rem;">
              <i class="fa-solid fa-city" style="font-size: 0.8rem;"></i>
              <span class="autocomplete-item-main">${d.name}</span>
            </div>
          `;
        });
      }

      if (colleges.length > 0) {
        html += `<div class="autocomplete-group-title" style="padding: 8px 12px 4px; font-size: 0.7rem;">Colleges & Universities</div>`;
        colleges.forEach(c => {
          html += `
            <div class="autocomplete-item mini-suggest-item" data-type="college" data-value="${c.name}" data-city="${c.city}" data-lat="${c.coords[0]}" data-lng="${c.coords[1]}" style="padding: 8px 12px; font-size: 0.85rem;">
              <i class="fa-solid fa-graduation-cap" style="font-size: 0.8rem;"></i>
              <span class="autocomplete-item-main">${c.name}</span>
            </div>
          `;
        });
      }

      if (neighborhoods.length > 0) {
        html += `<div class="autocomplete-group-title" style="padding: 8px 12px 4px; font-size: 0.7rem;">Popular Areas</div>`;
        neighborhoods.forEach(n => {
          html += `
            <div class="autocomplete-item mini-suggest-item" data-type="neighborhood" data-value="${n.name}" data-city="${n.city}" data-lat="${n.coords[0]}" data-lng="${n.coords[1]}" style="padding: 8px 12px; font-size: 0.85rem;">
              <i class="fa-solid fa-location-arrow" style="font-size: 0.8rem;"></i>
              <span class="autocomplete-item-main">${n.name}</span>
            </div>
          `;
        });
      }

      miniAutocomplete.innerHTML = html;
      miniAutocomplete.classList.add("active");

      // Bind autocomplete item click
      miniAutocomplete.querySelectorAll(".mini-suggest-item").forEach(item => {
        item.addEventListener("click", () => {
          const type = item.getAttribute("data-type");
          const val = item.getAttribute("data-value");
          const lat = item.getAttribute("data-lat");
          const lng = item.getAttribute("data-lng");
          
          miniSearch.value = val;
          AppState.currentSearchQuery = val;
          AppState.customLat = parseFloat(lat);
          AppState.customLng = parseFloat(lng);
          AppState.searchType = type;
          
          if (type === "district") {
            AppState.customZoom = 13;
            AppState.currentCityFilter = val;
            filterCity.value = val;
          } else {
            AppState.customZoom = type === "college" ? 15 : 14;
            const city = item.getAttribute("data-city");
            AppState.currentCityFilter = city;
            filterCity.value = city;
          }

          const sortSelect = document.getElementById("filter-sort");
          const distanceOpt = document.getElementById("sort-distance-opt");
          if (type === "college" || type === "neighborhood") {
            if (distanceOpt) distanceOpt.style.display = "block";
            AppState.currentSortOption = "distance";
            if (sortSelect) sortSelect.value = "distance";
          } else {
            if (distanceOpt) distanceOpt.style.display = "none";
            if (AppState.currentSortOption === "distance") {
              AppState.currentSortOption = "newest";
              if (sortSelect) sortSelect.value = "newest";
            }
          }

          miniAutocomplete.classList.remove("active");
          updateFilteredListings(true); // Recenter map coordinate focus
        });
      });
    });

    // Close autocomplete on outside click
    document.addEventListener("click", (e) => {
      if (!miniSearch.contains(e.target) && !miniAutocomplete.contains(e.target)) {
        miniAutocomplete.classList.remove("active");
      }
    });

    filterCity.addEventListener("change", (e) => {
      AppState.currentCityFilter = e.target.value;
      AppState.customLat = null;
      AppState.customLng = null;
      updateFilteredListings(true); // Recenter map coordinates on city change
    });

    filterType.addEventListener("change", (e) => {
      AppState.currentTypeFilter = e.target.value;
      updateFilteredListings();
    });

    filterRent.addEventListener("input", (e) => {
      const val = parseInt(e.target.value);
      rentVal.textContent = val === 20000 ? "₹20K+" : `₹${(val / 1000).toFixed(0)}K`;
      AppState.currentMaxRent = val;
      updateFilteredListings();
    });

    filterVerified.addEventListener("change", (e) => {
      AppState.currentVerifiedFilter = e.target.checked;
      updateFilteredListings();
    });

    filterGender.addEventListener("change", (e) => {
      AppState.currentGenderFilter = e.target.value;
      updateFilteredListings();
    });

    filterSort.addEventListener("change", (e) => {
      AppState.currentSortOption = e.target.value;
      updateFilteredListings();
    });

    // Amenities Checkboxes Listeners
    document.querySelectorAll(".filter-amenity").forEach(cb => {
      cb.addEventListener("change", () => {
        const checked = [];
        document.querySelectorAll(".filter-amenity:checked").forEach(input => {
          checked.push(input.value);
        });
        AppState.currentAmenitiesFilter = checked;
        updateFilteredListings();
      });
    });

    // Render Initial listings
    updateFilteredListings(true);
  }


  // ==================== 5. MAP INTERFACES & MARKERS ====================
  function initializeSearchMap() {

      // Default center on Guwahati
      let center = [26.1445, 91.7362];
      let zoom = 12;

      if (AppState.customLat && AppState.customLng) {
        center = [AppState.customLat, AppState.customLng];
        zoom = AppState.customZoom || 14;
      } else if (AppState.currentCityFilter) {
        const activeCity = RoomData.getCities().find(c => c.name === AppState.currentCityFilter);
        if (activeCity) {
          center = activeCity.coords;
          zoom = 13;
        }
      }

      // Leaflet map initialization
      AppState.map = loadLeafletMap('search-map', center, zoom);

      // Custom Geolocation button
      const locateControlDiv = document.createElement('div');
      locateControlDiv.style.cssText = 'position: absolute; top: 80px; right: 10px; z-index: 1000;';

      const btn = document.createElement('button');
      btn.id = 'map-locate-me-btn';
      btn.title = 'Locate Me';
      btn.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); color: var(--accent); width: 34px; height: 34px; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 1rem; cursor: pointer; box-shadow: var(--shadow-sm);';
      btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
      locateControlDiv.appendChild(btn);
      document.getElementById('search-map').appendChild(locateControlDiv);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (navigator.geolocation) {
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;
              AppState.map.setView([lat, lng], 14);

              if (AppState.locateCircle) {
                AppState.map.removeLayer(AppState.locateCircle);
              }
              AppState.locateCircle = L.circle([lat, lng], {
                color: 'var(--accent)',
                fillColor: 'var(--accent)',
                fillOpacity: 0.15,
                radius: 150
              }).addTo(AppState.map);

              btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
              showToast("Centered on your current location!", "success");
            },
            () => {
              btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
              showToast("Failed to fetch location. Please check GPS permission.", "error");
            }
          );
        } else {
          showToast("Geolocation not supported by browser.", "error");
        }
      });

      // Map click closes open popups
      AppState.map.on('click', () => {
        if (activePopup) {
          activePopup.remove();
          activePopup = null;
        }
        document.querySelectorAll(".custom-price-marker").forEach(m => m.classList.remove("active-marker"));
      });

      // Render markers now that the map is fully ready
      updateFilteredListings(true);
  }

  function updateFilteredListings(shouldRecenterMap = false) {
    const listings = RoomData.getListings();
    const isProximityActive = AppState.customLat && AppState.customLng && 
                              (AppState.searchType === "college" || AppState.searchType === "neighborhood");
    
    // Apply client filters
    let filtered = listings.filter(item => {
      // Exclude Quarantined listings
      if (item.status === "Quarantined") return false;
      
      // City Match
      if (AppState.currentCityFilter && item.city !== AppState.currentCityFilter) return false;
      
      // Type Match
      if (AppState.currentTypeFilter !== "All" && item.type !== AppState.currentTypeFilter) return false;
      
      // Rent Match
      if (AppState.currentMaxRent < 20000 && item.rent > AppState.currentMaxRent) return false;
      
      // Verified Match
      if (AppState.currentVerifiedFilter && !item.verified) return false;
      
      // Tenant preference match
      if (AppState.currentGenderFilter && AppState.currentGenderFilter !== "Any") {
        if (item.gender !== AppState.currentGenderFilter) return false;
      }

      // Amenities match
      if (AppState.currentAmenitiesFilter && AppState.currentAmenitiesFilter.length > 0) {
        const matchesAll = AppState.currentAmenitiesFilter.every(a => item.amenities.includes(a));
        if (!matchesAll) return false;
      }

      // Proximity Filtering vs Text Search Query Match
      if (isProximityActive) {
        const distance = getDistance(item.coords[0], item.coords[1], AppState.customLat, AppState.customLng);
        item.distance = distance;
        if (distance > 8) return false; // 8 km radius limit
      } else if (AppState.currentSearchQuery) {
        const query = AppState.currentSearchQuery.toLowerCase();
        const inTitle = item.title.toLowerCase().includes(query);
        const inAddr = item.address.toLowerCase().includes(query);
        const inArea = item.neighborhood.toLowerCase().includes(query);
        const inOwner = item.ownerName.toLowerCase().includes(query);
        const inCity = item.city.toLowerCase().includes(query);
        
        if (!inTitle && !inAddr && !inArea && !inOwner && !inCity) return false;
      }

      return true;
    });

    // Apply Sorting
    if (AppState.currentSortOption === "rent-asc") {
      filtered.sort((a, b) => a.rent - b.rent);
    } else if (AppState.currentSortOption === "rent-desc") {
      filtered.sort((a, b) => b.rent - a.rent);
    } else if (AppState.currentSortOption === "distance" && isProximityActive) {
      filtered.sort((a, b) => a.distance - b.distance);
    } else {
      // Default: Newest first
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Update count labels
    const countTarget = document.getElementById("listings-count");
    if (countTarget) countTarget.textContent = filtered.length;

    // Render cards list
    const cardTarget = document.getElementById("listings-cards-target");
    if (!cardTarget) return;

    // Show demo mode notice if all visible listings are demo listings
    const allDemo = filtered.length > 0 && filtered.every(l => l.isDemo);
    const existingBanner = document.getElementById("demo-mode-banner");
    if (existingBanner) existingBanner.remove();
    if (allDemo) {
      const banner = document.createElement("div");
      banner.id = "demo-mode-banner";
      banner.style.cssText = "background: rgba(255,92,26,0.1); border: 1px solid rgba(255,92,26,0.3); border-radius: 8px; padding: 10px 14px; margin-bottom: 12px; font-size: 0.82rem; color: var(--text-muted); display: flex; gap: 8px; align-items: flex-start;";
      banner.innerHTML = `<i class="fa-solid fa-circle-info" style="color: var(--accent); margin-top: 2px; flex-shrink: 0;"></i><span><strong style="color: var(--text-main);">Demo mode:</strong> Firebase not configured. These are sample listings. Open <strong style="color:var(--accent);">Developer API Settings</strong> (login screen) to connect your backend.</span>`;
      cardTarget.parentNode.insertBefore(banner, cardTarget);
    }

    if (filtered.length === 0) {
      cardTarget.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-folder-open"></i>
          <h4>No Rooms Found</h4>
          <p>Try expanding your rent slider, removing filters, or searching other Assam towns.</p>
        </div>
      `;
      clearMapMarkers();
      return;
    }

    cardTarget.innerHTML = filtered.map(item => {
      const verifiedBadge = item.verified ? `<span class="verified-tag"><i class="fa-solid fa-circle-check"></i> Verified</span>` : "";
      const distanceBadge = (isProximityActive && typeof item.distance === "number") 
        ? `<span class="distance-tag"><i class="fa-solid fa-route"></i> ${item.distance.toFixed(1)} km</span>` 
        : "";
      const genderBadgeClass = item.gender === "Male" ? "badge-gender-male" : (item.gender === "Female" ? "badge-gender-female" : "badge-gender-any");
      const genderText = item.gender === "Any" ? "Any Tenant" : (item.gender === "Male" ? "Boys Only" : "Girls Only");
      
      const isRented = item.status === "Rented Out";
      const statusBadge = isRented ? `<span class="rented-tag" style="background-color: var(--error); color: white;"><i class="fa-solid fa-ban"></i> Rented Out</span>` : "";
      
      return `
        <div class="listing-card ${isRented ? 'rented-card' : ''} animate-zoom" data-id="${item.id}" id="card-${item.id}">
          <div class="listing-card-img" style="${isRented ? 'filter: grayscale(0.8) opacity(0.65);' : ''}">
            <img src="${item.images[0]}" alt="${escapeHTML(item.title)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'">
            <span class="listing-card-badge ${genderBadgeClass}">${genderText}</span>
          </div>
          <div class="listing-card-details" style="${isRented ? 'opacity: 0.75;' : ''}">
            <div class="listing-card-top">
              <div class="listing-card-meta">
                <span class="accent-text"><i class="fa-solid fa-tag"></i> ${item.type}</span>
                <span>• ${item.sharing}</span>
                ${verifiedBadge}
                ${distanceBadge}
                ${statusBadge}
              </div>
              <h3 class="listing-card-title">${escapeHTML(item.title)}</h3>
              <p class="listing-card-addr"><i class="fa-solid fa-location-dot"></i> ${escapeHTML(item.neighborhood)}, ${escapeHTML(item.city)}</p>
            </div>
            <div class="listing-card-bottom">
              <div class="listing-card-price">
                <span class="price-value" style="${isRented ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">₹${item.rent.toLocaleString()}</span>
                <span class="price-period">per month</span>
              </div>
              <button class="btn ${isRented ? 'btn-outline' : 'btn-primary'} btn-sm card-view-btn">${isRented ? 'Rented' : 'View Details'}</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    // Bind card click event triggers details via hash update (enables browser back/close state)
    cardTarget.querySelectorAll(".listing-card").forEach(card => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-id");
        navigateToRoomDetails(id);
      });
    });

    // Update markers on Map
    renderMapMarkers(filtered, shouldRecenterMap);
  }

  function clearMapMarkers() {
    AppState.mapMarkers.forEach(m => AppState.map.removeLayer(m));
    AppState.mapMarkers = [];
    if (AppState.locateCircle) {
      AppState.map.removeLayer(AppState.locateCircle);
      AppState.locateCircle = null;
    }
    if (AppState.pulseCircle) {
      AppState.map.removeLayer(AppState.pulseCircle);
      AppState.pulseCircle = null;
    }
  }

  function renderMapMarkers(listings, shouldRecenter = false) {
    if (!AppState.map) return;

    clearMapMarkers();

    const bounds = [];
    let hasCoords = false;

    listings.forEach(item => {
      const isRented = item.status === "Rented Out";
      const priceText = isRented ? "Rented" : `₹${(item.rent / 1000).toFixed(1)}k`;
      const markerClass = isRented ? "custom-price-marker rented-marker" : "custom-price-marker";

      const icon = L.divIcon({
        className: 'custom-price-marker-container',
        html: `<div class="${markerClass}" id="marker-${item.id}">${priceText}</div>`,
        iconAnchor: [0, 0]
      });

      const marker = L.marker([item.coords[0], item.coords[1]], { icon });

      marker.on('click', () => {
        if (activePopup) {
          activePopup.remove();
          activePopup = null;
        }

        const popupHtml = `
          <div class="map-popup-card">
            <img src="${item.images[0]}" class="map-popup-img" alt="" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'">
            <div class="map-popup-body">
              <span class="map-popup-type">${item.type} • ${item.sharing} ${isRented ? '• <strong style="color:var(--error)">RENTED</strong>' : ''}</span>
              <h4 class="map-popup-title">${item.title}</h4>
              <div class="map-popup-bottom">
                <span class="map-popup-rent" style="${isRented ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">₹${item.rent.toLocaleString()}/mo</span>
                <button class="btn btn-primary btn-sm map-popup-btn" data-id="${item.id}">Details</button>
              </div>
            </div>
          </div>
        `;

        activePopup = L.popup({ offset: [0, -10], maxWidth: 260 })
          .setLatLng([item.coords[0], item.coords[1]])
          .setContent(popupHtml)
          .openOn(AppState.map);

        // Highlight active marker
        document.querySelectorAll(".custom-price-marker").forEach(m => m.classList.remove("active-marker"));
        const mDiv = document.getElementById(`marker-${item.id}`);
        if (mDiv) mDiv.classList.add("active-marker");

        // Highlight sidebar card
        document.querySelectorAll(".listing-card").forEach(c => c.classList.remove("active-card"));
        const cardEl = document.getElementById(`card-${item.id}`);
        if (cardEl) {
          cardEl.classList.add("active-card");
          cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        // Bind Details button inside popup — use timeout to wait for DOM
        setTimeout(() => {
          const btn = document.querySelector(`.map-popup-btn[data-id="${item.id}"]`);
          if (btn) {
            btn.addEventListener("click", () => {
              navigateToRoomDetails(item.id);
            });
          }
        }, 100);
      });

      marker.addTo(AppState.map);
      AppState.mapMarkers.push(marker);
      bounds.push([item.coords[0], item.coords[1]]);
      hasCoords = true;
    });

    // Recenter map viewport boundaries
    if (shouldRecenter && hasCoords) {
      if (AppState.customLat && AppState.customLng) {
        AppState.map.setView([AppState.customLat, AppState.customLng], AppState.customZoom || 14);

        if (AppState.pulseCircle) {
          AppState.map.removeLayer(AppState.pulseCircle);
        }
        AppState.pulseCircle = L.circle([AppState.customLat, AppState.customLng], {
          color: 'var(--accent)',
          fillColor: 'var(--accent)',
          fillOpacity: 0.08,
          radius: 350
        }).addTo(AppState.map);
      } else if (listings.length === 1) {
        AppState.map.setView([listings[0].coords[0], listings[0].coords[1]], 14);
      } else {
        AppState.map.fitBounds(bounds);
      }
    }
  }

  // ==================== 6. ROOM DETAILS MODAL ====================
  function navigateToRoomDetails(id) {
    const currentHash = window.location.hash || "#/";
    const basePath = currentHash.split("?")[0];
    const params = new URLSearchParams(currentHash.split("?")[1] || "");
    params.set("id", id);
    window.location.hash = `${basePath}?${params.toString()}`;
  }

  function showRoomDetails(id) {
    const listing = RoomData.getListings().find(item => item.id === id);
    if (!listing) return;

    AppState.activeListingId = id;

    const authContent = AppState.user ? `
      <div class="room-contact-box">
        <div class="owner-card-profile">
          <div class="owner-avatar"><i class="fa-solid fa-user-tie"></i></div>
          <div>
            <div class="owner-name-txt">${escapeHTML(listing.ownerName || "Room Owner")}</div>
            <div class="owner-role">Room Owner • Direct Contact</div>
          </div>
        </div>
        <div class="contact-actions-wrap">
          ${listing.ownerPhone ? `
            <button id="btn-reveal-phone" class="btn btn-primary" style="width:100%;"><i class="fa-solid fa-phone"></i> Tap to Reveal Number</button>
            <div id="phone-revealed" style="display:none; width:100%; display:none; flex-direction:column; gap:10px;">
              <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; text-align:center; font-size: 1.2rem; font-weight: 700; color: var(--accent); letter-spacing: 2px;">
                📞 ${escapeHTML(listing.ownerPhone)}
              </div>
              <a href="tel:${escapeHTML(listing.ownerPhone)}" class="btn btn-primary"><i class="fa-solid fa-phone"></i> Call Now</a>
              <a href="https://wa.me/91${listing.ownerPhone.replace(/\D/g,'')}?text=Hi%20${encodeURIComponent(listing.ownerName || '')},%20I%20am%20interested%20in%20your%20listing%20'${encodeURIComponent(listing.title)}'%20on%20BharaGhor" target="_blank" class="btn btn-outline" style="border-color: #25D366; color: #25D366;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
            </div>
          ` : `<p style="color: var(--text-muted); font-size: 0.85rem;"><i class="fa-solid fa-circle-info"></i> Contact number not available for this listing.</p>`}
        </div>
        ${listing.isDemo ? `<p style="font-size:0.75rem; color: var(--text-muted); margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border-color);"><i class="fa-solid fa-flask"></i> Demo listing — connect Firebase to see real owner contacts.</p>` : ''}
      </div>
    ` : `
      <div class="room-contact-box">
        <div class="owner-card-profile">
          <div class="owner-avatar"><i class="fa-solid fa-lock"></i></div>
          <div>
            <div class="owner-name-txt">Owner Number Locked</div>
            <div class="owner-role">Sign in to unlock contact info</div>
          </div>
        </div>
        <div class="contact-actions-wrap" style="padding-top: 12px;">
          <button id="btn-lock-signin-trigger" class="btn btn-primary w-100" style="padding: 12px; font-weight:700;"><i class="fa-solid fa-right-to-bracket"></i> Sign In to View Contact</button>
          <span class="contact-lock-txt">100% Free login, zero fees.</span>
        </div>
      </div>
    `;

    const verifiedBadge = listing.verified ? `<span class="room-detail-badge" style="background-color: var(--success); color:#000000;"><i class="fa-solid fa-circle-check"></i> Verified Owner</span>` : "";

    roomDetailContentTarget.innerHTML = `
      <div class="room-detail-img-gallery" style="position: relative;">
        <img id="detail-main-img" src="${listing.images[0]}" alt="${escapeHTML(listing.title)}" style="width: 100%; height: 300px; object-fit: cover;" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'">
        ${verifiedBadge}
      </div>
      ${listing.images.length > 1 ? `
        <div class="room-detail-thumbnails" style="display: flex; gap: 8px; margin-top: 8px; padding: 0 16px; overflow-x: auto;">
          ${listing.images.map((imgUrl, index) => `
            <div class="detail-thumb-wrap ${index === 0 ? 'active' : ''}" data-index="${index}" style="width: 60px; height: 60px; border-radius: 6px; overflow: hidden; border: 2px solid ${index === 0 ? 'var(--accent)' : 'transparent'}; cursor: pointer; transition: all 0.2s; flex-shrink: 0;">
              <img src="${imgUrl}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=100&q=60'">
            </div>
          `).join("")}
        </div>
      ` : ""}
      <div class="room-detail-body">
        <div class="room-detail-meta">
          <span class="accent-text"><i class="fa-solid fa-tag"></i> ${escapeHTML(listing.type)}</span>
          <span>• ${escapeHTML(listing.sharing)}</span>
          <span>• Prefer: ${listing.gender === "Any" ? "Bachelors/Family" : escapeHTML(listing.gender)}</span>
        </div>
        <h3 class="room-detail-title">${escapeHTML(listing.title)}</h3>
        <p class="room-detail-address"><i class="fa-solid fa-location-dot"></i> ${escapeHTML(listing.address)}</p>

        <div class="room-details-grid">
          <div class="detail-item-box">
            <span class="lbl">Rent / mo</span>
            <span class="val">₹${listing.rent.toLocaleString()}</span>
          </div>
          <div class="detail-item-box">
            <span class="lbl">Security Deposit</span>
            <span class="val">₹${listing.deposit.toLocaleString()}</span>
          </div>
          <div class="detail-item-box">
            <span class="lbl">Sharing Type</span>
            <span class="val" style="font-size:0.95rem;">${escapeHTML(listing.sharing)}</span>
          </div>
          <div class="detail-item-box">
            <span class="lbl">Preferred Renters</span>
            <span class="val" style="font-size:0.95rem;">${escapeHTML(listing.gender)}</span>
          </div>
        </div>

        <div class="room-desc-section">
          <h4>Room Description</h4>
          <p>${escapeHTML(listing.description)}</p>
        </div>

        <div class="room-amenities-section">
          <h4>Amenities Provided</h4>
          <div class="amenities-list-grid">
            ${listing.amenities.map(a => `
              <div class="amenity-list-item"><i class="fa-solid fa-square-check"></i> ${escapeHTML(a)}</div>
            `).join("")}
          </div>
        </div>

        <!-- Dynamic Photo Gallery Preview -->
        ${listing.images.length > 1 ? `
          <div class="room-desc-section mt-4">
            <h4>All Photos</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(120px, 1fr)); gap:12px;">
              ${listing.images.map(imgUrl => `
                <img src="${imgUrl}" class="gallery-preview-img" style="width:100%; height:90px; object-fit:cover; border-radius:8px; cursor:pointer;" alt="" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=300&q=80'">
              `).join("")}
            </div>
          </div>
        ` : ""}

        <!-- Unlock contact box section -->
        <div class="mt-4" id="detail-contact-wrapper">
          ${authContent}
          <div style="margin-top: 16px; display: flex; flex-direction: column; gap: 8px;">
            <button id="share-listing-btn" class="btn btn-secondary" style="width: 100%; border-color: var(--border-color);"><i class="fa-solid fa-share-nodes"></i> Share Room Listing</button>
            <button id="report-broker-btn" class="btn btn-outline" style="width: 100%; border-color: var(--error); color: var(--error); font-size: 0.85rem; padding: 10px; display: flex; align-items: center; justify-content: center; gap: 6px;"><i class="fa-solid fa-flag"></i> Report Broker / Commission Charged</button>
          </div>
        </div>
      </div>
    `;

    // Bind thumbnail click events if they exist
    const thumbnails = roomDetailContentTarget.querySelectorAll(".detail-thumb-wrap");
    const mainImgEl = document.getElementById("detail-main-img");
    thumbnails.forEach(thumb => {
      thumb.addEventListener("click", () => {
        // Deactivate all
        thumbnails.forEach(t => t.style.borderColor = "transparent");
        // Activate current
        thumb.style.borderColor = "var(--accent)";
        // Swap main image src
        const imgEl = thumb.querySelector("img");
        if (imgEl && mainImgEl) {
          mainImgEl.src = imgEl.src;
        }
      });
    });

    // Also bind gallery preview images to swap the main image
    const galleryPreviews = roomDetailContentTarget.querySelectorAll(".gallery-preview-img");
    galleryPreviews.forEach((previewImg, index) => {
      previewImg.addEventListener("click", () => {
        if (mainImgEl) {
          mainImgEl.src = previewImg.src;
        }
        // Sync thumbnail highlights
        if (thumbnails && thumbnails[index]) {
          thumbnails.forEach(t => t.style.borderColor = "transparent");
          thumbnails[index].style.borderColor = "var(--accent)";
        }
      });
    });

    roomDetailModal.classList.add("active");

    // Handle Report Broker
    const reportBrokerBtn = document.getElementById("report-broker-btn");
    if (reportBrokerBtn) {
      reportBrokerBtn.addEventListener("click", async () => {
        if (!AppState.user) {
          showToast("Please sign in to report a listing.", "error");
          openAuthModal();
          return;
        }
        
        if (confirm("Are you sure you want to report this listing for charging brokerage/commission or being listed by a broker?")) {
          reportBrokerBtn.disabled = true;
          reportBrokerBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Submitting report...`;
          try {
            const quarantined = await RoomData.reportListing(listing.id, AppState.user.email);
            showToast("Listing reported successfully. Thank you for keeping BharaGhor broker-free!", "success");
            roomDetailModal.classList.remove("active");
            if (quarantined) {
              showToast("This listing has been quarantined and hidden due to multiple reports.", "warning");
            }
          } catch (err) {
            console.error("Error reporting listing:", err);
            showToast("Failed to submit report. Please try again.", "error");
            reportBrokerBtn.disabled = false;
            reportBrokerBtn.innerHTML = `<i class="fa-solid fa-flag"></i> Report Broker / Commission Charged`;
          }
        }
      });
    }

    // Reveal phone number on button click
    const revealPhoneBtn = document.getElementById("btn-reveal-phone");
    const phoneRevealed = document.getElementById("phone-revealed");
    if (revealPhoneBtn && phoneRevealed) {
      revealPhoneBtn.addEventListener("click", () => {
        revealPhoneBtn.style.display = "none";
        phoneRevealed.style.display = "flex";
      });
    }

    // Click trigger unlock contact gate
    const unlockBtn = document.getElementById("unlock-details-btn");
    if (unlockBtn) {
      unlockBtn.addEventListener("click", () => {
        openAuthModal();
      });
    }

    // Bind share button click event
    const shareBtn = document.getElementById("share-listing-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => {
        const shareUrl = `${window.location.origin}${window.location.pathname}#/search?id=${listing.id}`;
        navigator.clipboard.writeText(shareUrl).then(() => {
          showToast("Listing link copied to clipboard!", "success");
        }).catch(err => {
          showToast("Failed to copy link", "error");
        });
      });
    }
  }

  function closeRoomDetails(bypassHashUpdate = false) {
    roomDetailModal.classList.remove("active");
    AppState.activeListingId = null;
    
    if (!bypassHashUpdate) {
      // Remove id from query parameters in hash
      const currentHash = window.location.hash || "#/";
      if (currentHash.includes("id=")) {
        const basePath = currentHash.split("?")[0];
        const params = new URLSearchParams(currentHash.split("?")[1] || "");
        params.delete("id");
        const qs = params.toString();
        window.location.hash = qs ? `${basePath}?${qs}` : basePath;
      }
    }
  }
  roomDetailClose.addEventListener("click", () => closeRoomDetails(false));

  // ==================== 7. GOOGLE AUTHENTICATION INTEGRATION ====================
  function openAuthModal() {
    // Reset to Google Sign-in step 1
    const step1 = document.getElementById("auth-step-1");
    const step2 = document.getElementById("auth-step-2");
    const subtitle = document.getElementById("auth-subtitle");
    
    if (step1) step1.style.display = "block";
    if (step2) step2.style.display = "none";
    
    if (subtitle) subtitle.textContent = "Sign in with Google to access direct owner details and list rooms.";
    
    // Hide phone number capture step by default

    // Reset card borders
    const roleSeekerBtn = document.getElementById("role-seeker-btn");
    const roleOwnerBtn = document.getElementById("role-owner-btn");
    if (roleSeekerBtn) roleSeekerBtn.style.borderColor = "var(--border-color)";
    if (roleOwnerBtn) roleOwnerBtn.style.borderColor = "var(--border-color)";
    
    authModal.classList.add("active");

    // Force re-initialization of Google Sign-in to render properly
    setTimeout(initializeGoogleSignIn, 100);
  }
  function closeAuthModal() {
    authModal.classList.remove("active");
  }

  authModalClose.addEventListener("click", closeAuthModal);

  // Initialize Google Sign-In
  function initializeGoogleSignIn() {
    const container = document.getElementById("google-gsi-button-container");
    if (!container) return;

    // Render a premium custom styled "Continue with Google" button
    container.innerHTML = `
      <button id="btn-firebase-google-login" class="btn btn-secondary w-100" style="display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 50px; font-weight: 600; padding: 12px 24px; font-size: 0.95rem; border: 1px solid var(--border-color); background: var(--bg-secondary); color: var(--text-main); cursor: pointer; transition: all 0.2s ease; width: 280px; margin: 10px auto;">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-right: 4px;">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615Z" fill="#4285F4"/>
          <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.439 15.992 5.513 18 9 18Z" fill="#34A853"/>
          <path d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.96H.957A8.996 8.996 0 0 0 0 9c0 1.458.347 2.835.957 4.04l3.007-2.333Z" fill="#FBBC05"/>
          <path d="M9 3.579c1.322 0 2.508.454 3.44 1.35l2.58-2.58C13.462.896 11.426 0 9 0 5.513 0 2.439 2.008.957 4.96l3.007 2.332C4.672 5.163 6.656 3.579 9 3.579Z" fill="#EA4335"/>
        </svg>
        Continue with Google
      </button>
    `;

    const btn = document.getElementById("btn-firebase-google-login");
    if (btn) {
      btn.addEventListener("click", () => {
        showToast("Opening Google Sign-In...", "warning");
        const provider = new firebase.auth.GoogleAuthProvider();
        
        firebase.auth().signInWithPopup(provider)
          .then(async (result) => {
            const firebaseUser = result.user;
            showToast("Authenticated with Google successfully!", "success");
            
            // Check if user profile exists in Firestore
            const userDoc = await firebase.firestore().collection("users").doc(firebaseUser.uid).get();
            if (userDoc.exists) {
              const userData = userDoc.data();
              AppState.user = {
                uid: firebaseUser.uid,
                name: userData.name || firebaseUser.displayName || "",
                email: userData.email || firebaseUser.email || "",
                role: userData.role || "Seeker",
                picture: userData.picture || firebaseUser.photoURL || "",
                phone: userData.phone || ""
              };
              localStorage.setItem("bharaghar_user", JSON.stringify(AppState.user));
              renderUserMenu();
              updateAuthUIState();
              closeAuthModal();
              showToast(`Welcome back, ${AppState.user.name}!`, "success");
              
              if (AppState.user.role === "Owner") {
                window.location.hash = "#/my-listings";
              } else {
                window.location.hash = "#/search";
              }
            } else {
              // Direct user to role selection
              AppState.tempGoogleUser = {
                uid: firebaseUser.uid,
                name: firebaseUser.displayName || "",
                email: firebaseUser.email || "",
                picture: firebaseUser.photoURL || ""
              };
              const step1 = document.getElementById("auth-step-1");
              const step2 = document.getElementById("auth-step-2");
              const subtitle = document.getElementById("auth-subtitle");
              
              if (step1) step1.style.display = "none";
              if (step2) step2.style.display = "block";
              if (subtitle) subtitle.textContent = "Please select your role to continue linking your Google account.";
            }
          })
          .catch((err) => {
            console.error("Firebase Auth Error:", err);
            showToast("Firebase authentication failed: " + err.message, "error");
          });
      });
    }
  }

  // Seeker select click
  const roleSeekerBtn = document.getElementById("role-seeker-btn");
  if (roleSeekerBtn) {
    roleSeekerBtn.addEventListener("click", () => {
      if (!AppState.tempGoogleUser) {
        showToast("Authentication state missing. Please sign in again.", "error");
        return;
      }
      saveUserProfileAndSignIn(AppState.tempGoogleUser.name, AppState.tempGoogleUser.email, "Seeker", AppState.tempGoogleUser.picture);
    });
  }

  // Owner select click — show phone collection step first
  const roleOwnerBtn = document.getElementById("role-owner-btn");
  if (roleOwnerBtn) {
    roleOwnerBtn.addEventListener("click", () => {
      if (!AppState.tempGoogleUser) {
        showToast("Please sign in with Google first.", "error");
        return;
      }
      // Show phone step
      const step2 = document.getElementById("auth-step-2");
      const stepPhone = document.getElementById("auth-step-phone");
      const subtitle = document.getElementById("auth-subtitle");
      if (step2) step2.style.display = "none";
      if (stepPhone) stepPhone.style.display = "block";
      if (subtitle) subtitle.textContent = "One last step — add your contact number.";
    });
  }

  // Phone step — confirm button
  const btnConfirmPhone = document.getElementById("btn-confirm-phone");
  if (btnConfirmPhone) {
    btnConfirmPhone.addEventListener("click", () => {
      const phoneInput = document.getElementById("owner-phone-input");
      const phone = phoneInput ? phoneInput.value.trim() : "";
      
      if (!phone || !/^[6-9][0-9]{9}$/.test(phone)) {
        if (phoneInput) phoneInput.style.borderColor = "var(--error)";
        showToast("Please enter a valid 10-digit Indian mobile number.", "error");
        return;
      }
      if (phoneInput) phoneInput.style.borderColor = "var(--border-color)";

      if (!AppState.tempGoogleUser) {
        if (AppState.user) {
          AppState.tempGoogleUser = {
            name: AppState.user.name,
            email: AppState.user.email,
            picture: AppState.user.picture || "",
            phone: phone
          };
        } else {
          showToast("Authentication state missing. Please sign in again.", "error");
          return;
        }
      }
      AppState.tempGoogleUser.phone = phone;
      saveUserProfileAndSignIn(
        AppState.tempGoogleUser.name,
        AppState.tempGoogleUser.email,
        "Owner",
        AppState.tempGoogleUser.picture,
        phone
      );
    });
  }

  // Back to role selection from phone step
  const btnBackToRole = document.getElementById("btn-back-to-role");
  if (btnBackToRole) {
    btnBackToRole.addEventListener("click", () => {
      const step2 = document.getElementById("auth-step-2");
      const stepPhone = document.getElementById("auth-step-phone");
      const subtitle = document.getElementById("auth-subtitle");
      if (stepPhone) stepPhone.style.display = "none";
      if (step2) step2.style.display = "block";
      if (subtitle) subtitle.textContent = "Please select your role to continue linking your Google account.";
    });
  }

  async function saveUserProfileAndSignIn(name, email, role, picture = "", phone = "") {
    try {
      const firebaseUser = firebase.auth().currentUser;
      if (!firebaseUser) {
        showToast("No active Firebase session. Please sign in again.", "error");
        return;
      }

      const userProfile = {
        uid: firebaseUser.uid,
        name: name || firebaseUser.displayName || "",
        email: email || firebaseUser.email || "",
        role: role,
        picture: picture || firebaseUser.photoURL || "",
        phone: phone || "",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      showToast("Creating user profile...", "warning");
      // Store user profile in Firestore
      await firebase.firestore().collection("users").doc(firebaseUser.uid).set(userProfile);

      AppState.user = {
        uid: firebaseUser.uid,
        name: userProfile.name,
        email: userProfile.email,
        role: role,
        picture: userProfile.picture,
        phone: userProfile.phone
      };
      localStorage.setItem("bharaghar_user", JSON.stringify(AppState.user));

      renderUserMenu();
      updateAuthUIState();
      closeAuthModal();
      showToast(`Welcome! Signed in as ${role === "Seeker" ? "Room Seeker" : "Room Owner"}.`, "success");

      if (role === "Owner") {
        window.location.hash = "#/my-listings";
      } else {
        window.location.hash = "#/search";
      }

      if (AppState.activeListingId) {
        showRoomDetails(AppState.activeListingId);
      }
    } catch (err) {
      console.error("Error saving user profile:", err);
      showToast("Failed to save user profile. Please try again.", "error");
    }
  }

  async function switchUserRole(newRole) {
    if (!AppState.user) {
      showToast("Please sign in first.", "error");
      return;
    }
    const firebaseUser = firebase.auth().currentUser;
    if (!firebaseUser) {
      showToast("Authentication required.", "error");
      return;
    }

    if (newRole === "Owner" && !AppState.user.phone) {
      AppState.tempGoogleUser = {
        uid: firebaseUser.uid,
        name: AppState.user.name,
        email: AppState.user.email,
        picture: AppState.user.picture || ""
      };
      
      const authModal = document.getElementById("auth-modal");
      const step1 = document.getElementById("auth-step-1");
      const step2 = document.getElementById("auth-step-2");
      const stepPhone = document.getElementById("auth-step-phone");
      const subtitle = document.getElementById("auth-subtitle");
      
      if (step1) step1.style.display = "none";
      if (step2) step2.style.display = "none";
      if (stepPhone) stepPhone.style.display = "block";
      if (subtitle) subtitle.textContent = "Please provide your WhatsApp number to switch to Owner mode.";
      
      if (authModal) authModal.classList.add("active");
      return;
    }

    try {
      showToast("Updating your profile role...", "warning");
      
      await firebase.firestore().collection("users").doc(firebaseUser.uid).update({
        role: newRole
      });

      AppState.user.role = newRole;
      localStorage.setItem("bharaghar_user", JSON.stringify(AppState.user));

      renderUserMenu();
      updateAuthUIState();
      
      showToast(`Switched to ${newRole === "Owner" ? "Owner Mode" : "Seeker Mode"} successfully!`, "success");

      if (newRole === "Owner") {
        window.location.hash = "#/my-listings";
      } else {
        window.location.hash = "#/search";
      }
    } catch (err) {
      console.error("Error updating role:", err);
      showToast("Failed to switch role. Please try again.", "error");
    }
  }

  function updateAuthUIState() {
    if (AppState.user) {
      const ownerNameInput = document.getElementById("owner-name");
      const ownerPhoneInput = document.getElementById("owner-phone");
      if (ownerNameInput) ownerNameInput.value = AppState.user.name || "";
      if (ownerPhoneInput) {
        ownerPhoneInput.value = AppState.user.phone || "";
        // If phone is pre-filled from profile, make it readonly (prevent accidental change)
        // But keep it editable so user can correct it if needed
      }
    }
  }

  // Initial trigger
  updateAuthUIState();

  // Delayed trigger of Google Sign-in SDK load
  setTimeout(initializeGoogleSignIn, 500);

  // ==================== 8. MULTI-STEP "LIST ROOM" FORM FLOW ====================
  function triggerListRoomFlow() {
    if (!AppState.user) {
      showToast("Authentication required to list a room", "warning");
      openAuthModal();
      return;
    }
    
    // Reset form coordinates, steps visual classes
    listRoomForm.reset();
    showFormStep(1);

    // Reset image inputs and preview
    // Reset all 3 image slots
    for (let s = 1; s <= 3; s++) {
      const fileInput = document.getElementById(`room-img-file-${s}`);
      const urlInput = document.getElementById(`room-img-url-${s}`);
      const placeholder = document.getElementById(`placeholder-${s}`);
      const previewContainer = document.getElementById(`preview-container-${s}`);
      const previewImg = document.getElementById(`preview-img-${s}`);
      if (fileInput) fileInput.value = "";
      if (urlInput) urlInput.value = "";
      if (previewImg) previewImg.src = "";
      if (placeholder) placeholder.style.display = "flex";
      if (previewContainer) previewContainer.style.display = "none";
    }
    
    // Set logged in user info values
    document.getElementById("owner-name").value = AppState.user.name || "";
    const phoneField = document.getElementById("owner-phone");
    phoneField.value = AppState.user.phone || "";
    // If no phone on profile, make sure field is editable and highlighted
    if (!AppState.user.phone) {
      phoneField.placeholder = "Enter your 10-digit WhatsApp number";
      phoneField.style.borderColor = "var(--accent)";
      setTimeout(() => {
        // Auto-advance to step 3 isn't right - just show a helpful toast
        showToast("Please fill in your contact number before submitting.", "warning");
      }, 300);
    } else {
      phoneField.style.borderColor = "var(--border-color)";
    }
    
    // Populate form cities
    const formCitySelect = document.getElementById("form-city");
    formCitySelect.innerHTML = "";
    RoomData.getCities().forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = c.name;
      formCitySelect.appendChild(opt);
    });

    listRoomModal.classList.add("active");
    
    // Delayed setup Leaflet selector picker map
    setTimeout(initializeFormCoordinatesMap, 200);
  }

  if (listRoomNavBtn) {
    listRoomNavBtn.addEventListener("click", triggerListRoomFlow);
  }
  if (listRoomNavBtnMobile) {
    listRoomNavBtnMobile.addEventListener("click", () => {
      mobileNavOverlay.classList.remove("active");
      triggerListRoomFlow();
    });
  }
  if (listRoomClose) {
    listRoomClose.addEventListener("click", () => {
      listRoomModal.classList.remove("active");
    });
  }

  // Step wizard controller buttons triggers
  document.querySelectorAll(".next-step-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextStep = parseInt(btn.getAttribute("data-next"));
      
      // Simple validation for previous step fields
      const currentStep = nextStep - 1;
      const stepEl = document.querySelector(`.form-step[data-step="${currentStep}"]`);
      const inputs = stepEl.querySelectorAll("input[required], select[required]");
      
      let valid = true;
      inputs.forEach(input => {
        if (!input.value) {
          input.style.borderColor = "var(--error)";
          valid = false;
        } else {
          input.style.borderColor = "var(--border-color)";
        }
      });

      if (!valid) {
        showToast("Please fill all required fields", "error");
        return;
      }

      showFormStep(nextStep);
    });
  });

  document.querySelectorAll(".prev-step-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const prevStep = parseInt(btn.getAttribute("data-prev"));
      showFormStep(prevStep);
    });
  });
  function showFormStep(stepNum) {
    document.querySelectorAll(".form-step").forEach(step => {
      step.classList.remove("active");
    });
    const target = document.querySelector(`.form-step[data-step="${stepNum}"]`);
    if (target) target.classList.add("active");

    // If map picker step, trigger resize for Leaflet to prevent rendering issues
    if (stepNum === 2 && AppState.formMap) {
      setTimeout(() => {
        AppState.formMap.invalidateSize();
        recenterFormMapOnSelectedCity();
      }, 150);
    }
  }

  function initializeFormCoordinatesMap() {
    if (AppState.formMap) {
      recenterFormMapOnSelectedCity();
      return;
    }

    const defaultCoords = [26.1445, 91.7362]; // Guwahati center default

    AppState.formMap = loadLeafletMap('form-map', defaultCoords, 12);

    AppState.formMarker = L.marker(defaultCoords, { draggable: true }).addTo(AppState.formMap);

    // Bind marker drag
    AppState.formMarker.on("dragend", () => {
      const pos = AppState.formMarker.getLatLng();
      const lat = pos.lat;
      const lng = pos.lng;
      if (!isLocationInAssam(lat, lng)) {
        showToast("Error: Pinned location is outside Assam boundaries! Snapping back.", "error");
        recenterFormMapOnSelectedCity();
      } else {
        updateFormCoordsText();
      }
    });

    // Map click updates marker
    AppState.formMap.on("click", (e) => {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      if (!isLocationInAssam(lat, lng)) {
        showToast("Error: Clicked location is outside Assam boundaries!", "error");
      } else {
        AppState.formMarker.setLatLng([lat, lng]);
        updateFormCoordsText();
      }
    });

    // Form city change
    const formCitySelect = document.getElementById("form-city");
    if (formCitySelect) {
      formCitySelect.addEventListener("change", recenterFormMapOnSelectedCity);
    }

    // Manual coordinate inputs
    const handleManualCoordsChange = () => {
      const lat = parseFloat(document.getElementById("coords-lat").value);
      const lng = parseFloat(document.getElementById("coords-lng").value);
      if (!isNaN(lat) && !isNaN(lng)) {
        if (!isLocationInAssam(lat, lng)) {
          showToast("Error: Manual coordinates fall outside Assam boundaries! Snapping back.", "error");
          recenterFormMapOnSelectedCity();
        } else {
          AppState.formMarker.setLatLng([lat, lng]);
          AppState.formMap.setView([lat, lng]);
        }
      }
    };

    document.getElementById("coords-lat").addEventListener("change", handleManualCoordsChange);
    document.getElementById("coords-lng").addEventListener("change", handleManualCoordsChange);

    // Live Location button
    const liveLocationBtn = document.getElementById("btn-live-location");
    if (liveLocationBtn) {
      liveLocationBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
          showToast("Error: Geolocation is not supported by your browser.", "error");
          return;
        }

        liveLocationBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Fetching...`;
        liveLocationBtn.disabled = true;

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            liveLocationBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Live Location`;
            liveLocationBtn.disabled = false;

            if (!isLocationInAssam(lat, lng)) {
              showToast("Error: Your live location falls outside Assam boundaries!", "error");
            } else {
              AppState.formMarker.setLatLng([lat, lng]);
              AppState.formMap.setView([lat, lng], 14);
              updateFormCoordsText();
              showToast("Live location fetched successfully!", "success");
            }
          },
          (error) => {
            liveLocationBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Live Location`;
            liveLocationBtn.disabled = false;
            let errMsg = "Unable to retrieve your location.";
            if (error.code === error.PERMISSION_DENIED) {
              errMsg = "Permission denied. Please enable location services.";
            }
            showToast("Error: " + errMsg, "error");
          },
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
        );
      });
    }

    updateFormCoordsText();
    recenterFormMapOnSelectedCity();
  }

  function updateFormCoordsText() {
    if (!AppState.formMarker) return;
    const pos = AppState.formMarker.getLatLng();
    const lat = pos.lat;
    const lng = pos.lng;
    document.getElementById("coords-lat").value = lat.toFixed(5);
    document.getElementById("coords-lng").value = lng.toFixed(5);
  }

  function recenterFormMapOnSelectedCity() {
    const cityName = document.getElementById("form-city").value;
    const activeCity = RoomData.getCities().find(c => c.name === cityName);
    if (activeCity && AppState.formMap && AppState.formMarker) {
      AppState.formMap.setView([activeCity.coords[0], activeCity.coords[1]], 13);
      AppState.formMarker.setLatLng([activeCity.coords[0], activeCity.coords[1]]);
      updateFormCoordsText();
    }
  }

  // Form Neighborhood Autocomplete Setup
  const formNeighborhoodInput = document.getElementById("form-neighborhood");
  const formNeighborhoodAutocomplete = document.getElementById("form-neighborhood-autocomplete");
  const formCitySelect = document.getElementById("form-city");

  if (formNeighborhoodInput && formNeighborhoodAutocomplete) {
    formNeighborhoodInput.addEventListener("input", (e) => {
      const text = e.target.value.trim().toLowerCase();
      if (!text) {
        formNeighborhoodAutocomplete.innerHTML = "";
        formNeighborhoodAutocomplete.style.display = "none";
        return;
      }

      // Get matching neighborhoods & colleges from ASSAM_SEARCH_INDEX
      const searchIndex = RoomData.getSearchIndex();
      const matches = searchIndex.filter(item => 
        (item.type === "neighborhood" || item.type === "college") &&
        (item.name.toLowerCase().includes(text) || item.city.toLowerCase().includes(text))
      ).slice(0, 5);

      if (matches.length === 0) {
        formNeighborhoodAutocomplete.innerHTML = "";
        formNeighborhoodAutocomplete.style.display = "none";
        return;
      }

      let html = `<div class="autocomplete-group-title" style="padding: 8px 12px 4px; font-size: 0.7rem;">Matching Areas</div>`;
      matches.forEach(m => {
        const icon = m.type === "college" ? "fa-solid fa-graduation-cap" : "fa-solid fa-location-arrow";
        html += `
          <div class="autocomplete-item form-suggest-item" data-value="${m.name}" data-city="${m.city}" data-lat="${m.coords[0]}" data-lng="${m.coords[1]}" style="padding: 8px 12px; font-size: 0.85rem; display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <i class="${icon}" style="font-size: 0.8rem; color: var(--accent);"></i>
            <div>
              <span class="autocomplete-item-main" style="font-weight: 600;">${m.name}</span>
              <span class="autocomplete-item-sub" style="font-size: 0.75rem; color: var(--text-muted); display: block;">${m.city}</span>
            </div>
          </div>
        `;
      });

      formNeighborhoodAutocomplete.innerHTML = html;
      formNeighborhoodAutocomplete.style.display = "block";
      formNeighborhoodAutocomplete.classList.add("active");

      // Bind clicks
      formNeighborhoodAutocomplete.querySelectorAll(".form-suggest-item").forEach(item => {
        item.addEventListener("click", () => {
          const val = item.getAttribute("data-value");
          const city = item.getAttribute("data-city");
          const lat = parseFloat(item.getAttribute("data-lat"));
          const lng = parseFloat(item.getAttribute("data-lng"));

          formNeighborhoodInput.value = val;
          
          // Set city select dropdown
          if (formCitySelect) {
            formCitySelect.value = city;
          }

          // Move Map coordinates
          if (AppState.formMap && AppState.formMarker) {
            const pos = { lat, lng };
            if (!isLocationInAssam(lat, lng)) {
              showToast("Warning: Autocomplete coordinates fall outside Assam boundaries!", "warning");
            }
            AppState.formMap.setView([lat, lng], 14);
            AppState.formMarker.setLatLng([lat, lng]);
            
            // Update hidden and text fields
            const latDisplay = document.getElementById("selected-lat");
            const lngDisplay = document.getElementById("selected-lng");
            if (latDisplay) latDisplay.textContent = lat.toFixed(5);
            if (lngDisplay) lngDisplay.textContent = lng.toFixed(5);
            document.getElementById("coords-lat").value = lat;
            document.getElementById("coords-lng").value = lng;
          }

          formNeighborhoodAutocomplete.innerHTML = "";
          formNeighborhoodAutocomplete.style.display = "none";
        });
      });
    });

    // Close popover on outside click
    document.addEventListener("click", (e) => {
      if (!formNeighborhoodInput.contains(e.target) && !formNeighborhoodAutocomplete.contains(e.target)) {
        formNeighborhoodAutocomplete.style.display = "none";
      }
    });
  }

  // Handle Room Image File Upload for 3 Slots
  function setupImageSlot(slotNum) {
    const fileInput = document.getElementById(`room-img-file-${slotNum}`);
    const placeholder = document.getElementById(`placeholder-${slotNum}`);
    const previewContainer = document.getElementById(`preview-container-${slotNum}`);
    const previewImg = document.getElementById(`preview-img-${slotNum}`);
    const urlInput = document.getElementById(`room-img-url-${slotNum}`);

    if (fileInput) {
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          showToast("Image size exceeds 5MB. Please choose a smaller photo.", "error");
          fileInput.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = (event) => {
          if (previewImg) previewImg.src = event.target.result;
          if (placeholder) placeholder.style.display = "none";
          if (previewContainer) previewContainer.style.display = "block";
          if (urlInput) urlInput.value = ""; // Clear URL if file chosen
        };
        reader.readAsDataURL(file);
      });
    }

    if (urlInput) {
      urlInput.addEventListener("input", () => {
        const url = urlInput.value.trim();
        if (url) {
          if (fileInput) fileInput.value = "";
          if (previewImg) previewImg.src = url;
          if (placeholder) placeholder.style.display = "none";
          if (previewContainer) previewContainer.style.display = "block";
        } else {
          // If URL is cleared and file input is also empty, reset
          if (!fileInput.value) {
            if (placeholder) placeholder.style.display = "flex";
            if (previewContainer) previewContainer.style.display = "none";
            if (previewImg) previewImg.src = "";
          }
        }
      });
    }
  }

  // Set up all 3 slots
  for (let s = 1; s <= 3; s++) {
    setupImageSlot(s);
  }

  // Click handlers for the remove buttons
  document.querySelectorAll(".btn-remove-slot-img").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      const slotNum = btn.getAttribute("data-slot");
      const fileInput = document.getElementById(`room-img-file-${slotNum}`);
      const placeholder = document.getElementById(`placeholder-${slotNum}`);
      const previewContainer = document.getElementById(`preview-container-${slotNum}`);
      const previewImg = document.getElementById(`preview-img-${slotNum}`);
      const urlInput = document.getElementById(`room-img-url-${slotNum}`);

      if (fileInput) fileInput.value = "";
      if (urlInput) urlInput.value = "";
      if (placeholder) placeholder.style.display = "flex";
      if (previewContainer) previewContainer.style.display = "none";
      if (previewImg) previewImg.src = "";
    });
  });

  // Handle Complete Room Submit form
  listRoomForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Check user is logged in
    if (!AppState.user) {
      showToast("Session expired. Please sign in again", "error");
      listRoomModal.classList.remove("active");
      openAuthModal();
      return;
    }

    // Capture values
    const title = document.getElementById("room-title").value.trim();
    const type = document.getElementById("room-type").value;
    const rent = parseInt(document.getElementById("room-rent").value);
    const deposit = parseInt(document.getElementById("room-deposit").value);
    const sharing = document.getElementById("room-sharing").value;
    const gender = document.getElementById("room-gender").value;
    const city = document.getElementById("form-city").value;
    const neighborhood = document.getElementById("form-neighborhood").value.trim();
    const address = document.getElementById("form-address").value.trim();
    const lat = parseFloat(document.getElementById("coords-lat").value);
    const lng = parseFloat(document.getElementById("coords-lng").value);
    const description = document.getElementById("room-desc").value.trim() || "No description provided.";
    const ownerPhone = document.getElementById("owner-phone").value.trim();

    // Validate phone
    if (!ownerPhone || !/^[6-9][0-9]{9}$/.test(ownerPhone)) {
      document.getElementById("owner-phone").style.borderColor = "var(--error)";
      showToast("Please enter a valid 10-digit WhatsApp number for tenants to reach you.", "error");
      showFormStep(3);
      return;
    }
    document.getElementById("owner-phone").style.borderColor = "var(--border-color)";

    // Capture checked amenities
    const amenities = [];
    document.querySelectorAll("input[name='amenity']:checked").forEach(cb => {
      amenities.push(cb.value);
    });

    if (amenities.length === 0) {
      amenities.push("Water Supply 24/7", "Two Wheeler Parking"); // Default mock basic amenities
    }

    // Handle images — file upload via Firebase Storage + ImgBB API or direct URL for 3 slots
    const uploadProgressEl = document.getElementById("upload-progress-multi");
    const uploadProgressText = document.getElementById("upload-progress-text");

    const backupImages = [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80"
    ];

    const finalImageUrls = [];

    if (uploadProgressEl) uploadProgressEl.style.display = "block";

    for (let slot = 1; slot <= 3; slot++) {
      const fileInput = document.getElementById(`room-img-file-${slot}`);
      const urlInput = document.getElementById(`room-img-url-${slot}`);
      let slotUrl = "";

      if (fileInput && fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        try {
          if (uploadProgressText) uploadProgressText.textContent = `Uploading photo ${slot} to ImgBB...`;
          showToast(`Uploading photo ${slot}...`, "warning");

          const formData = new FormData();
          formData.append("image", file);
          
          const response = await fetch("https://api.imgbb.com/1/upload?key=ed00f79dbce051c8bb0366fcfa1a10bd", {
            method: "POST",
            body: formData
          });
          
          const data = await response.json();
          if (data && data.success) {
            slotUrl = data.data.url;
          } else {
            throw new Error(data.error ? data.error.message : "ImgBB upload failed");
          }
        } catch (imgbbErr) {
          console.error(`ImgBB upload failed for slot ${slot}:`, imgbbErr);
          showToast(`Photo ${slot} upload failed. Skipping this image.`, "error");
        }
      }

      if (!slotUrl && urlInput && urlInput.value.trim()) {
        slotUrl = urlInput.value.trim();
      }

      if (slotUrl) {
        finalImageUrls.push(slotUrl);
      }
    }

    if (uploadProgressEl) uploadProgressEl.style.display = "none";

    // If no images uploaded or linked, choose a random placeholder
    if (finalImageUrls.length === 0) {
      finalImageUrls.push(backupImages[Math.floor(Math.random() * backupImages.length)]);
    }

    const newListing = {
      title,
      city,
      neighborhood,
      address,
      coords: [lat, lng],
      type,
      rent,
      deposit,
      sharing,
      gender,
      amenities,
      verified: false,
      ownerName: AppState.user.name,
      ownerPhone: ownerPhone,
      ownerEmail: AppState.user.email,
      ownerUid: AppState.user.uid,
      images: finalImageUrls,
      description
    };

    // Store inside data.js Firestore connection
    try {
      showToast("Saving listing details...", "warning");
      await RoomData.addListing(newListing);
      listRoomModal.classList.remove("active");
      showToast("Your Room listed live in Assam successfully!", "success");
      // Redirect to search view centered on listings and coordinates
      window.location.hash = `#/search?city=${encodeURIComponent(city)}`;
    } catch (err) {
      console.error("Error listing room:", err);
      showToast(err.message || "Failed to save room listing. Please try again.", "error");
    }
  });

  // ==================== 8.5 MY LISTINGS PAGE & EDIT MODAL HANDLERS ====================
  function renderMyListings() {
    if (!AppState.user) {
      showToast("Please sign in to view your listings", "warning");
      window.location.hash = "#/";
      return;
    }
    
    const listings = RoomData.getListings().filter(l => l.ownerEmail === AppState.user.email);
    
    let listingsHTML = "";
    if (listings.length === 0) {
      listingsHTML = `
        <div class="empty-state-my-listings" style="padding: 60px 24px; text-align: center; background: var(--bg-secondary); border-radius: 12px; border: 1px dashed var(--border-color); margin-top: 24px;">
          <i class="fa-regular fa-folder-open" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 16px; display: block;"></i>
          <h3 style="font-size: 1.3rem; margin-bottom: 8px;">No Listings Found</h3>
          <p class="muted-text">You haven't listed any rooms in Assam yet.</p>
          <button id="my-listings-add-btn" class="btn btn-primary mt-3"><i class="fa-solid fa-plus"></i> List Your Room FREE</button>
        </div>
      `;
    } else {
      listingsHTML = `
        <div class="my-listings-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; margin-top: 24px;">
          ${listings.map(item => {
            const isRented = item.status === "Rented Out";
            const isQuarantined = item.status === "Quarantined";
            
            let statusClass = "status-badge available";
            if (isRented) {
              statusClass = "status-badge rented";
            } else if (isQuarantined) {
              statusClass = "status-badge quarantined";
            }
            
            let actionButtons = "";
            if (isQuarantined) {
              actionButtons = `
                <div style="color: var(--error); font-size: 0.8rem; font-weight: 700; padding: 6px 0; text-align: center; width: 100%; border: 1px dashed rgba(255, 69, 58, 0.3); border-radius: 6px; background: rgba(255, 69, 58, 0.05);">
                  ⚠️ Flagged / Quarantined
                </div>
              `;
            } else {
              const btnText = isRented ? "Mark Available" : "Mark Rented Out";
              const btnClass = isRented ? "btn btn-outline btn-sm status-toggle-btn available" : "btn btn-outline btn-sm status-toggle-btn rented";
              actionButtons = `<button class="${btnClass}" data-id="${item.id}" style="flex: 1;">${btnText}</button>`;
            }
            
            return `
              <div class="my-listing-card ${isRented ? 'rented-card' : ''} ${isQuarantined ? 'quarantined-card' : ''}" data-id="${item.id}" style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; transition: all var(--transition-normal); position: relative;">
                <div style="position: relative; height: 160px; overflow: hidden;">
                  <img src="${item.images[0]}" style="width: 100%; height: 100%; object-fit: cover; ${isRented || isQuarantined ? 'filter: grayscale(0.8) opacity(0.65);' : ''}" alt="" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'">
                  <span class="${statusClass}" style="position: absolute; top: 12px; left: 12px; font-size: 0.7rem; font-weight: 700; padding: 4px 10px; border-radius: 20px; text-transform: uppercase;">
                    ${item.status}
                  </span>
                </div>
                <div style="padding: 16px; display: flex; flex-direction: column; flex: 1; gap: 12px;">
                  <div>
                    <h3 style="font-size: 1.1rem; line-height: 1.3; font-weight: 600; margin-bottom: 6px;">${escapeHTML(item.title)}</h3>
                    <p class="muted-text" style="font-size: 0.85rem;"><i class="fa-solid fa-location-dot"></i> ${escapeHTML(item.neighborhood)}, ${escapeHTML(item.city)}</p>
                  </div>
                  <div style="font-size: 1.2rem; font-weight: 700; color: var(--accent);">
                    ₹${item.rent.toLocaleString()} <span style="font-size: 0.8rem; font-weight: 400; color: var(--text-muted);">/ month</span>
                  </div>
                  <div style="display: flex; gap: 10px; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border-color); align-items: center; flex-wrap: wrap;">
                    ${actionButtons}
                    ${!isQuarantined ? `<button class="btn btn-outline btn-sm edit-btn" data-id="${item.id}" title="Edit"><i class="fa-solid fa-pen"></i> Edit</button>` : ''}
                    <button class="btn btn-outline btn-sm delete-btn" data-id="${item.id}" style="color: var(--error); border-color: rgba(255, 69, 58, 0.2);" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }
    
    appView.innerHTML = `
      <div class="view-wrapper" style="max-width: 1200px; margin: 0 auto; padding: 40px 24px;">
        <div class="my-listings-header" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 20px;">
          <div>
            <h1 style="font-size: 2.2rem; margin-bottom: 6px;">My Room Listings</h1>
            <p class="muted-text">Manage and update your rental posts across Assam districts</p>
          </div>
          <button id="my-listings-add-top-btn" class="btn btn-primary"><i class="fa-solid fa-plus"></i> List Another Room</button>
        </div>
        
        ${listingsHTML}
      </div>
    `;
    
    // Bind Add listing CTA
    const addBtn = document.getElementById("my-listings-add-btn");
    const addTopBtn = document.getElementById("my-listings-add-top-btn");
    if (addBtn) addBtn.addEventListener("click", triggerListRoomFlow);
    if (addTopBtn) addTopBtn.addEventListener("click", triggerListRoomFlow);
    
    // Bind Toggle Availability status
    document.querySelectorAll(".status-toggle-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          showToast("Updating availability...", "warning");
          const updated = await RoomData.toggleListingStatus(id);
          if (updated) {
            showToast(`Status updated to ${updated.status}`, "success");
            renderMyListings();
          }
        } catch (err) {
          console.error("Status update error:", err);
          showToast("Failed to update status.", "error");
        }
      });
    });
    
    // Bind Delete Listing
    document.querySelectorAll(".delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (confirm("Are you sure you want to delete this listing permanently? This action cannot be undone.")) {
          try {
            showToast("Deleting listing...", "warning");
            await RoomData.deleteListing(id);
            showToast("Listing deleted successfully", "success");
            renderMyListings();
          } catch (err) {
            console.error("Delete error:", err);
            showToast("Failed to delete listing.", "error");
          }
        }
      });
    });
    
    // Bind Edit Details
    document.querySelectorAll(".edit-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        openEditListingModal(id);
      });
    });
  }

  function openEditListingModal(id) {
    const listing = RoomData.getListings().find(l => l.id === id);
    if (!listing) return;
    
    document.getElementById("edit-room-id").value = listing.id;
    document.getElementById("edit-room-title").value = listing.title;
    document.getElementById("edit-room-rent").value = listing.rent;
    document.getElementById("edit-room-deposit").value = listing.deposit;
    document.getElementById("edit-room-desc").value = listing.description;
    
    const modal = document.getElementById("edit-room-modal");
    modal.classList.add("active");
  }

  // Setup Edit Listing Modal Form Handling
  const editRoomForm = document.getElementById("edit-room-form");
  const editRoomModal = document.getElementById("edit-room-modal");
  const editRoomClose = document.getElementById("edit-room-close");
  const editRoomCancel = document.getElementById("edit-room-cancel");
  
  if (editRoomClose) {
    editRoomClose.addEventListener("click", () => editRoomModal.classList.remove("active"));
  }
  if (editRoomCancel) {
    editRoomCancel.addEventListener("click", () => editRoomModal.classList.remove("active"));
  }
  
  if (editRoomForm) {
    editRoomForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("edit-room-id").value;
      const title = document.getElementById("edit-room-title").value.trim();
      const rent = parseInt(document.getElementById("edit-room-rent").value);
      const deposit = parseInt(document.getElementById("edit-room-deposit").value);
      const description = document.getElementById("edit-room-desc").value.trim();
      
      try {
        showToast("Updating listing...", "warning");
        const updated = await RoomData.updateListing(id, { title, rent, deposit, description });
        if (updated) {
          showToast("Listing details updated successfully", "success");
          editRoomModal.classList.remove("active");
          renderMyListings();
        }
      } catch (err) {
        console.error("Update error:", err);
        showToast("Failed to update listing.", "error");
      }
    });
  }

  // ==================== 9. STATIC PAGE RENDERS (ABOUT, CONTACT, BLOG, PRIVACY) ====================
  function renderAbout() {
    appView.innerHTML = `
      <div class="view-wrapper">
        <div class="support-page-hero">
          <h1 style="text-transform: uppercase; letter-spacing: 1.5px;">OUR MISSION IN ASSAM</h1>
          <p style="font-size: 1.25rem; font-weight: 600; color: var(--accent); margin-top: 8px;">Connecting people directly. <br>No brokers. No middlemen.</p>
        </div>
        <div class="support-content-section" style="max-width: 800px; margin: 0 auto; padding: 40px 24px;">
          <p style="font-size: 1.1rem; line-height: 1.8; color: var(--text-light); margin-bottom: 32px;">BharaGhor is a map-first rental platform built for Assam. Finding a good room in Guwahati, Dibrugarh, or Tezpur should not cost you extra money in broker fees. Our goal is simple — give homeowners and tenants a direct line to each other, with no one in between.</p>
          
          <div class="about-stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px; margin: 40px 0;">
            <div class="stat-card" style="background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); padding: 24px; border-radius: 16px; text-align: center; transition: all 0.3s ease;">
              <div class="stat-num" style="font-size: 3rem; font-weight: 800; color: var(--accent); line-height: 1;">35</div>
              <div class="stat-label" style="font-size: 0.9rem; color: var(--text-muted); margin-top: 8px; font-weight: 500;">Districts covered</div>
            </div>
            <div class="stat-card" style="background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); padding: 24px; border-radius: 16px; text-align: center; transition: all 0.3s ease;">
              <div class="stat-num" style="font-size: 3rem; font-weight: 800; color: var(--accent); line-height: 1;">0%</div>
              <div class="stat-label" style="font-size: 0.9rem; color: var(--text-muted); margin-top: 8px; font-weight: 500;">Brokerage fee</div>
            </div>
            <div class="stat-card" style="background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); padding: 24px; border-radius: 16px; text-align: center; transition: all 0.3s ease;">
              <div class="stat-num" style="font-size: 3rem; font-weight: 800; color: var(--accent); line-height: 1;">Direct</div>
              <div class="stat-label" style="font-size: 0.9rem; color: var(--text-muted); margin-top: 8px; font-weight: 500;">Owner contact only</div>
            </div>
          </div>

          <hr style="border: 0; border-top: 1px solid rgba(255, 255, 255, 0.08); margin: 48px 0;">

          <h2 style="font-size: 0.8rem; text-transform: uppercase; color: var(--accent); letter-spacing: 2px; margin-bottom: 8px;">VERIFIED INFORMATION</h2>
          <h3 style="font-size: 1.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 16px;">Every listing is checked. Every time.</h3>
          <p style="font-size: 1.05rem; line-height: 1.8; color: var(--text-muted); margin-bottom: 48px;">We manually verify all listings submitted by owners. If a broker is found interfering with any listing, that account is removed from the platform immediately. This keeps BharaGhor a trusted space — focused entirely on making housing affordable and accessible for everyone.</p>

          <hr style="border: 0; border-top: 1px solid rgba(255, 255, 255, 0.08); margin: 48px 0;">

          <h2 style="font-size: 0.8rem; text-transform: uppercase; color: var(--accent); letter-spacing: 2px; margin-bottom: 8px;">CORE VALUES</h2>
          <h3 style="font-size: 1.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 24px;">What we stand for</h3>
          
          <div class="values-list" style="display: flex; flex-direction: column; gap: 32px; margin-bottom: 48px;">
            <div class="value-item" style="display: flex; gap: 16px; align-items: flex-start;">
              <div class="value-icon" style="background: rgba(255, 107, 0, 0.1); color: var(--accent); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="fa-solid fa-ban"></i></div>
              <div>
                <h4 style="font-size: 1.2rem; font-weight: 600; color: var(--text-main); margin-bottom: 4px;">Broker-free, always</h4>
                <p style="color: var(--text-muted); line-height: 1.6;">0% fees, no brokerage, no exceptions — now or ever.</p>
              </div>
            </div>
            
            <div class="value-item" style="display: flex; gap: 16px; align-items: flex-start;">
              <div class="value-icon" style="background: rgba(255, 107, 0, 0.1); color: var(--accent); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="fa-solid fa-eye"></i></div>
              <div>
                <h4 style="font-size: 1.2rem; font-weight: 600; color: var(--text-main); margin-bottom: 4px;">Full transparency</h4>
                <p style="color: var(--text-muted); line-height: 1.6;">See exact location, monthly rent, deposit, and house rules — before you make a single call.</p>
              </div>
            </div>

            <div class="value-item" style="display: flex; gap: 16px; align-items: flex-start;">
              <div class="value-icon" style="background: rgba(255, 107, 0, 0.1); color: var(--accent); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="fa-solid fa-map-location-dot"></i></div>
              <div>
                <h4 style="font-size: 1.2rem; font-weight: 600; color: var(--text-main); margin-bottom: 4px;">For every town in Assam</h4>
                <p style="color: var(--text-muted); line-height: 1.6;">Not just Guwahati — we are growing listings in Silchar, Bongaigaon, Nagaon, and beyond.</p>
              </div>
            </div>
          </div>

          <hr style="border: 0; border-top: 1px solid rgba(255, 255, 255, 0.08); margin: 48px 0;">

          <h2 style="font-size: 0.8rem; text-transform: uppercase; color: var(--accent); letter-spacing: 2px; margin-bottom: 8px;">CONTACT</h2>
          <h3 style="font-size: 1.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 16px;">Have a question or found an issue?</h3>
          <p style="font-size: 1.05rem; line-height: 1.8; color: var(--text-muted); margin-bottom: 24px;">If you have suggestions, want to list your room, or need to report a wrong listing — visit our contact page or mail us directly. We read every message.</p>
          
          <div class="about-links" style="display: flex; gap: 24px; font-weight: 600;">
            <a href="#/contact" style="color: var(--accent); text-decoration: none; display: flex; align-items: center; gap: 4px; transition: color 0.2s ease;">Contact page <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.8rem;"></i></a>
            <a href="#/" onclick="event.preventDefault(); const btn = document.getElementById('list-room-nav-btn'); if (btn) btn.click();" style="color: var(--accent); text-decoration: none; display: flex; align-items: center; gap: 4px; transition: color 0.2s ease;">List your room <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.8rem;"></i></a>
          </div>
        </div>
      </div>
    `;
  }

  function renderContact() {
    appView.innerHTML = `
      <div class="view-wrapper">
        <div class="support-page-hero">
          <h1>Contact Us</h1>
          <p>We would love to hear from you. Have issues or reports?</p>
        </div>
        <div class="contact-container">
          <div class="contact-info-panel">
            <div class="contact-card">
              <div class="contact-card-icon"><i class="fa-solid fa-phone"></i></div>
              <div class="contact-card-details">
                <h3>Direct Hotline Support</h3>
                <p>Chat directly with our administrative team for list verifications.</p>
                <a href="https://wa.me/919365844130" target="_blank"><i class="fa-brands fa-whatsapp"></i> Chat on WhatsApp</a>
              </div>
            </div>

            <div class="contact-card">
              <div class="contact-card-icon"><i class="fa-regular fa-envelope"></i></div>
              <div class="contact-card-details">
                <h3>Email Inquiries</h3>
                <p>For official support, feature suggestions, or business inquiries.</p>
                <a href="mailto:bharaghorassam@gmail.com">bharaghorassam@gmail.com</a>
              </div>
            </div>

            <div class="contact-card">
              <div class="contact-card-icon"><i class="fa-brands fa-instagram"></i></div>
              <div class="contact-card-details">
                <h3>Social Handles</h3>
                <p>Follow us on Instagram for accommodation updates and tips.</p>
                <a href="https://instagram.com/thezombie._.d" target="_blank">@thezombie._.d</a>
              </div>
            </div>
          </div>

          <div class="contact-form-panel">
            <h2>Send a Quick Message</h2>
            <p>Fill out the details below and we will revert back within 24 hours.</p>
            <form id="contact-form-submit">
              <div class="form-group mb-3">
                <label for="c-name">Full Name *</label>
                <input type="text" id="c-name" placeholder="Your name" required>
              </div>
              <div class="form-group mb-3">
                <label for="c-email">Email Address *</label>
                <input type="email" id="c-email" placeholder="email@gmail.com" required>
              </div>
              <div class="form-group mb-3">
                <label for="c-msg">Your Message *</label>
                <textarea id="c-msg" rows="4" placeholder="How can we help you? (Please specify NCT listings/issue reports)" required></textarea>
              </div>
              <button type="submit" class="btn btn-primary w-100">Send Message <i class="fa-solid fa-paper-plane"></i></button>
            </form>
          </div>
        </div>
      </div>
    `;

    document.getElementById("contact-form-submit").addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Thank you! Your inquiry has been sent to the BharaGhor team.", "success");
      e.target.reset();
    });
  }

  // ==================== ADMIN PANEL ====================
  async function renderAdminPanel() {
    if (!appView) return;

    // Only allow admin email
    if (!AppState.user || AppState.user.email !== ADMIN_EMAIL) {
      appView.innerHTML = `
        <div style="padding: 60px 24px; text-align: center;">
          <i class="fa-solid fa-lock" style="font-size: 3rem; color: var(--error); margin-bottom: 16px;"></i>
          <h2 style="color: var(--text-main);">Access Denied</h2>
          <p style="color: var(--text-muted);">You don't have permission to view this page.</p>
          <a href="#/" class="btn btn-primary mt-3">Go Home</a>
        </div>`;
      return;
    }

    appView.innerHTML = `
      <div style="max-width: 900px; margin: 0 auto; padding: 24px 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid var(--border-color); padding-bottom: 16px;">
          <h2 style="color: var(--text-main); margin: 0;"><i class="fa-solid fa-shield-halved" style="color: var(--accent);"></i> Admin Panel</h2>
          <span style="color: var(--text-muted); font-size: 0.85rem;">Logged in as ${AppState.user.email}</span>
        </div>
        <div id="admin-listings-container">
          <div style="text-align:center; padding: 40px; color: var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> Loading all listings...</div>
        </div>
      </div>`;

    // Load all listings
    const allListings = RoomData.getListings();
    const container = document.getElementById("admin-listings-container");

    if (!allListings || allListings.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align:center;">No listings found.</p>`;
      return;
    }

    container.innerHTML = `
      <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 16px;">Total listings: <strong style="color: var(--text-main);">${allListings.length}</strong></p>
      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${allListings.map(item => `
          <div class="admin-listing-card" data-id="${item.id}" style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 16px; display: flex; gap: 16px; align-items: flex-start;">
            <img src="${item.images[0]}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; flex-shrink: 0;" onerror="this.src='https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=200&q=60'">
            <div style="flex: 1; min-width: 0;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
                <span style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${escapeHTML(item.title)}</span>
                ${item.verified ? `<span style="background: #22c55e22; color: #22c55e; font-size: 0.7rem; padding: 2px 8px; border-radius: 20px; font-weight: 600;">✓ Verified</span>` : `<span style="background: var(--bg-primary); color: var(--text-muted); font-size: 0.7rem; padding: 2px 8px; border-radius: 20px;">Unverified</span>`}
                ${item.status === "Rented Out" ? `<span style="background: #ef444422; color: #ef4444; font-size: 0.7rem; padding: 2px 8px; border-radius: 20px; font-weight: 600;">Rented Out</span>` : ""}
              </div>
              <div style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: 6px;">
                📍 ${escapeHTML(item.neighborhood)}, ${escapeHTML(item.city)} &nbsp;|&nbsp; ₹${item.rent.toLocaleString()}/mo &nbsp;|&nbsp; ${escapeHTML(item.type)} • ${escapeHTML(item.sharing)}
              </div>
              <div style="color: var(--text-muted); font-size: 0.8rem;">
                👤 ${escapeHTML(item.ownerName || "—")} &nbsp;|&nbsp; 📞 ${escapeHTML(item.ownerPhone || "—")} &nbsp;|&nbsp; ✉️ ${escapeHTML(item.ownerEmail || "—")}
              </div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px; flex-shrink: 0;">
              <button class="btn btn-sm admin-verify-btn" data-id="${item.id}" data-verified="${item.verified}" style="font-size: 0.75rem; padding: 6px 12px; background: ${item.verified ? 'transparent' : 'var(--accent)'}; color: ${item.verified ? 'var(--text-muted)' : '#fff'}; border: 1px solid ${item.verified ? 'var(--border-color)' : 'var(--accent)'}; border-radius: 6px; cursor: pointer;">
                ${item.verified ? "Unverify" : "✓ Verify"}
              </button>
              <button class="btn btn-sm admin-delete-btn" data-id="${item.id}" style="font-size: 0.75rem; padding: 6px 12px; background: transparent; color: var(--error); border: 1px solid var(--error); border-radius: 6px; cursor: pointer;">
                🗑 Delete
              </button>
            </div>
          </div>
        `).join("")}
      </div>`;

    // Verify/Unverify button handlers
    document.querySelectorAll(".admin-verify-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        const isVerified = btn.dataset.verified === "true";
        btn.disabled = true;
        btn.textContent = "Saving...";
        try {
          await RoomData.updateListing(id, { verified: !isVerified });
          showToast(isVerified ? "Listing unverified." : "Listing verified!", "success");
          renderAdminPanel();
        } catch (err) {
          showToast("Failed to update listing.", "error");
          btn.disabled = false;
        }
      });
    });

    // Delete button handlers
    document.querySelectorAll(".admin-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        if (!confirm("Are you sure you want to delete this listing? This cannot be undone.")) return;
        btn.disabled = true;
        btn.textContent = "Deleting...";
        try {
          await RoomData.deleteListing(id);
          showToast("Listing deleted.", "success");
          renderAdminPanel();
        } catch (err) {
          showToast("Failed to delete listing.", "error");
          btn.disabled = false;
        }
      });
    });
  }

  function renderBlog(params) {
    if (params && params.post) {
      const post = RoomData.getBlogPost(params.post);
      if (!post) {
        showToast("Blog article not found", "error");
        window.location.hash = "#/blog";
        return;
      }
      
      appView.innerHTML = `
        <div class="view-wrapper" style="max-width: 800px; margin: 0 auto; padding: 40px 24px;">
          <div class="blog-details-nav" style="margin-bottom: 24px;">
            <a href="#/blog" class="btn btn-secondary btn-sm"><i class="fa-solid fa-arrow-left"></i> Back to Blog</a>
          </div>
          
          <article class="blog-post-article">
            <div class="article-meta" style="display: flex; gap: 16px; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px; align-items: center;">
              <span class="article-tag" style="background: var(--accent-glow); color: var(--accent); padding: 2px 8px; border-radius: 4px; font-weight: 600;">${post.tag}</span>
              <span>• <i class="fa-regular fa-calendar"></i> ${post.date}</span>
              <span>• <i class="fa-regular fa-clock"></i> ${post.read}</span>
            </div>
            <h1 style="font-size: 2.5rem; line-height: 1.2; font-weight: 800; margin-bottom: 24px; font-family: var(--font-heading);">${post.title}</h1>
            
            <div class="article-hero-img" style="margin-bottom: 32px; border-radius: 12px; overflow: hidden; height: 350px;">
              <img src="${post.img}" style="width: 100%; height: 100%; object-fit: cover;" alt="">
            </div>
            
            <div class="article-body-content" style="font-size: 1.1rem; line-height: 1.8; color: var(--text-secondary);">
              ${post.content}
            </div>
          </article>
        </div>
      `;
      return;
    }

    const articles = RoomData.getBlogPosts();

    appView.innerHTML = `
      <div class="view-wrapper">
        <div class="support-page-hero">
          <h1>BharaGhor Assam Blog</h1>
          <p>Read about housing, room listings, and rental tips in Assam.</p>
        </div>
        
        <div class="blog-grid">
          ${articles.map(a => `
            <a href="#/blog?post=${a.id}" class="blog-card" style="display: block; cursor: pointer;">
              <div class="blog-card-img"><img src="${a.img}" alt="${a.title}"></div>
              <div class="blog-card-body">
                <span class="blog-card-tag">${a.tag}</span>
                <h3 class="blog-card-title">${a.title}</h3>
                <p class="blog-card-desc">${a.desc}</p>
                <div class="blog-card-meta">
                  <span><i class="fa-regular fa-calendar"></i> ${a.date}</span>
                  <span><i class="fa-regular fa-clock"></i> ${a.read}</span>
                </div>
              </div>
            </a>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderPrivacy() {
    appView.innerHTML = `
      <div class="view-wrapper">
        <div class="support-page-hero">
          <h1>Privacy Policy</h1>
          <p>Last updated: June 05, 2026</p>
        </div>
        <div class="support-content-section">
          <h2>1. Data Collection</h2>
          <p>We collect essential information to verify listings and listings creator identity, which includes name, email, Google Profile details, and WhatsApp phone number. We also capture room physical details and geographical lat/lng coordinate coordinates.</p>
          
          <h2>2. Use of Information</h2>
          <p>Your phone numbers are encrypted/gated behind a Google sign-in barrier to prevent spam and scraping bots from harvesting contacts. Coordinates are displayed openly on our interactive map to help tenants find exact landmarks.</p>

          <h2>3. Cookies & LocalStorage</h2>
          <p>We use standard HTML5 local storage capabilities to cache user states and persist mock listings on your local device. No tracking cookies are set.</p>
        </div>
      </div>
    `;
  }

  function renderTerms() {
    appView.innerHTML = `
      <div class="view-wrapper">
        <div class="support-page-hero">
          <h1>Terms of Service</h1>
          <p>Last updated: June 05, 2026</p>
        </div>
        <div class="support-content-section">
          <h2>1. Zero Brokerage Guarantee</h2>
          <p>Any account listing rooms on behalf of a middleman or agency charging commission/brokerage fees will be banned. Bhara Ghor is exclusively for direct owner-to-tenant transactions.</p>
          
          <h2>2. Coordinate Accuracy</h2>
          <p>Homeowners must submit correct, exact physical coordinates of their rooms. Providing fake coordinates to display rooms in busier hubs is strictly prohibited.</p>

          <h2>3. Tenant Conduct</h2>
          <p>Users must use contact details strictly to discuss house rent. Contacting landlords for irrelevant or spam services will result in access termination.</p>
        </div>
      </div>
    `;
  }

  window.addEventListener("scroll", () => {
    const header = document.querySelector(".main-header");
    if (header) {
      if (window.scrollY > 30) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }
  }, { passive: true });

  // Mobile Menu Triggers
  mobileMenuTrigger.addEventListener("click", () => {
    mobileNavOverlay.classList.add("active");
  });

  mobileMenuClose.addEventListener("click", () => {
    mobileNavOverlay.classList.remove("active");
  });

  mobileNavOverlay.addEventListener("click", (e) => {
    if (e.target === mobileNavOverlay) {
      mobileNavOverlay.classList.remove("active");
    }
  });

  // Listen to the Firebase real-time listings cache updates
  window.addEventListener("listingsUpdated", () => {
    const hash = window.location.hash || "#/";
    if (hash.split("?")[0] === "#/search") {
      updateFilteredListings();
    } else if (hash.split("?")[0] === "#/my-listings") {
      renderMyListings();
    } else if (hash.split("?")[0] === "#/admin") {
      renderAdminPanel();
    }
  });

  // Listen to Firebase Auth State Changes — only when Firebase is configured
  if (typeof firebase !== "undefined" && firebase.apps && firebase.apps.length > 0 && firebase.auth) {
    firebase.auth().onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Retrieve user role from Firestore
          const userDoc = await firebase.firestore().collection("users").doc(firebaseUser.uid).get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            AppState.user = {
              uid: firebaseUser.uid,
              name: userData.name || firebaseUser.displayName || "",
              email: userData.email || firebaseUser.email || "",
              role: userData.role || "Seeker",
              picture: userData.picture || firebaseUser.photoURL || "",
              phone: userData.phone || ""
            };
            localStorage.setItem("bharaghar_user", JSON.stringify(AppState.user));
          } else {
            // User doesn't have a profile yet (must select role)
            AppState.tempGoogleUser = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName,
              email: firebaseUser.email,
              picture: firebaseUser.photoURL || ""
            };
            openAuthModal();
            // Direct to Step 2: Role Selection
            const step1 = document.getElementById("auth-step-1");
            const step2 = document.getElementById("auth-step-2");
            const subtitle = document.getElementById("auth-subtitle");
            if (step1) step1.style.display = "none";
            if (step2) step2.style.display = "block";
            if (subtitle) subtitle.textContent = "Please select your role to continue registration.";
          }
        } catch (err) {
          console.error("Error fetching user profile:", err);
        }
      } else {
        AppState.user = null;
        localStorage.removeItem("bharaghar_user");
      }
      renderUserMenu();
      updateAuthUIState();
      
      // Re-render views depending on route
      const hash = window.location.hash || "#/";
      if (hash.split("?")[0] === "#/my-listings") {
        renderMyListings();
      } else if (hash.split("?")[0] === "#/search") {
        updateFilteredListings();
      }
    });
  }
});
