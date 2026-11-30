"use strict";

/* ---------- DATA ---------- */

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=70`;

const PRODUCTS = [
  { id: 1, name: "Nova X Smartphone", category: "Smartphones", price: 899, popular: true, image: img("photo-1511707171634-5f897ff02aa9") },
  { id: 2, name: "Pixel Edge 5G", category: "Smartphones", price: 749, image: img("photo-1598327105666-5b89351aff97") },
  { id: 3, name: "Aero Pro 14 Laptop", category: "Laptops", price: 1499, popular: true, image: img("photo-1517336714731-489689fd1ca8") },
  { id: 4, name: "Slate 15 Ultrabook", category: "Laptops", price: 1099, image: img("photo-1593642632823-8f785ba67e45") },
  { id: 5, name: "Studio Wireless Headphones", category: "Headphones", price: 299, popular: true, image: img("photo-1505740420928-5e560c06d30e") },
  { id: 6, name: "Pulse Over-Ear Headphones", category: "Headphones", price: 199, image: img("photo-1583394838336-acd977736f90") },
  { id: 7, name: "Orbit Smartwatch", category: "Accessories", price: 249, popular: true, image: img("photo-1546868871-7041f2a55e12") },
  { id: 8, name: "Glide Wireless Mouse", category: "Accessories", price: 59, image: img("photo-1527864550417-7fd91fc51a46") },
  { id: 9, name: "Mech Pro Keyboard", category: "Accessories", price: 129, image: img("photo-1587829741301-dc798b83add3") },
  { id: 10, name: "Nova Mini Smartphone", category: "Smartphones", price: 529, image: img("photo-1610945415295-d9bbf067e59c") }
];

const FALLBACK_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#191F29"/><text x="50%" y="50%" fill="#929BAA" font-family="sans-serif" font-size="22" text-anchor="middle">Image unavailable</text></svg>'
);

const ROUTES = ["home", "catalog", "about", "contact", "ui-kit"];
const DEFAULT_ROUTE = "home";

/* ---------- STATE ---------- */

const favorites = new Set();
const filters = {
  query: "",
  category: "All"
};

let sessionSeconds = 0;
let sessionTimerId = null;
let loadingTimeout = null;
let formStatusTimeout = null;

const FORM_RULES = [
  { name: "name", minLength: 2, message: "Please enter your name (at least 2 characters, not only spaces)." },
  { name: "message", minLength: 10, message: "Message must have at least 10 characters (not only spaces)." }
];

/* ---------- DOM REFERENCES ---------- */

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav a");

const popularGrid = document.querySelector("#popular-grid");
const catalogGrid = document.querySelector("#catalog-grid");

const searchInput = document.querySelector("#search-input");
const categoriesBox = document.querySelector("#categories");

const favCount = document.querySelector("#fav-count");
const timerEl = document.querySelector("#session-timer");

const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const searchHint = document.querySelector("#search-hint");
const emptyQuery = document.querySelector("#empty-query");
const emptyQueryText = document.querySelector("#empty-query-text");

const statePanels = document.querySelectorAll("[data-state]");
const stateButtons = document.querySelectorAll("[data-show-state]");

/* ---------- ROUTING ---------- */

function getRoute() {
  const name = window.location.hash.replace(/^#\/?/, "");
  return ROUTES.includes(name) ? name : DEFAULT_ROUTE;
}

function renderRoute() {
  const route = getRoute();

  pages.forEach((page) => {
    page.classList.toggle("active", page.dataset.page === route);
  });

  navLinks.forEach((link) => {
    const active = link.dataset.route === route;

    link.classList.toggle("active", active);

    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  window.scrollTo(0, 0);
}

function navigate(route) {
  if (ROUTES.includes(route)) {
    window.location.hash = "#/" + route;
  }
}

/* ---------- PRODUCT CARDS ---------- */

function createCard(product) {
  const card = document.createElement("article");
  card.className = "card";

  const imgWrap = document.createElement("div");
  imgWrap.className = "card-img";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.name;
  image.loading = "lazy";

  image.addEventListener("error", () => {
    image.src = FALLBACK_IMG;
  }, { once: true });

  imgWrap.appendChild(image);

  const title = document.createElement("h3");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.className = "cat-label";
  category.textContent = product.category;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = "$" + product.price.toLocaleString("en-US");

  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.className = "fav-btn";
  favoriteButton.dataset.fav = product.id;

  card.append(imgWrap, title, category, price, favoriteButton);

  setFavButton(
    favoriteButton,
    favorites.has(product.id),
    product.name
  );

  return card;
}

function setFavButton(button, isFavorite, name) {
  button.classList.toggle("active", isFavorite);
  button.textContent = isFavorite ? "♥" : "♡";
  button.setAttribute("aria-pressed", String(isFavorite));

  button.setAttribute(
    "aria-label",
    (isFavorite ? "Remove from favorites: " : "Add to favorites: ") + name
  );
}

function renderGrid(grid, products) {
  if (!grid) return;

  grid.replaceChildren(...products.map(createCard));
}

/* ---------- VALIDATION (pure) ---------- */

function validateInput(value, minLength = 1) {
  if (typeof value !== "string") return false;

  return value.trim().length >= minLength;
}

/* ---------- FILTERING ---------- */

function filterProducts(products, query, category) {
  const normalizedQuery = query.trim().toLowerCase();

  return products.filter((product) => {
    const matchesCategory =
      category === "All" ||
      product.category === category;

    const matchesQuery =
      product.name.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesQuery;
  });
}

function getFilteredProducts() {
  return filterProducts(PRODUCTS, filters.query, filters.category);
}

function renderCatalog() {
  const products = getFilteredProducts();
  const trimmedQuery = filters.query.trim();

  renderGrid(catalogGrid, products);

  if (searchHint) {
    searchHint.classList.toggle(
      "hidden",
      filters.query.length === 0 || validateInput(filters.query)
    );
  }

  if (emptyQuery && emptyQueryText) {
    emptyQueryText.textContent = trimmedQuery;
    emptyQuery.classList.toggle("hidden", trimmedQuery === "");
  }

  if (products.length === 0) {
    renderState("empty");
  } else {
    renderState("content");
  }
}

/* ---------- SCREEN STATES ---------- */

function renderState(stateName) {
  const allowedStates = ["loading", "content", "empty", "error"];

  if (!allowedStates.includes(stateName)) return;

  statePanels.forEach((panel) => {
    panel.classList.toggle(
      "hidden",
      panel.dataset.state !== stateName
    );
  });

  stateButtons.forEach((button) => {
    const active = button.dataset.showState === stateName;

    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function simulateLoading() {
  window.clearTimeout(loadingTimeout);

  renderState("loading");

  loadingTimeout = window.setTimeout(() => {
    renderCatalog();
  }, 1500);
}

function resetFilters() {
  filters.query = "";
  filters.category = "All";

  if (searchInput) {
    searchInput.value = "";
  }

  if (categoriesBox) {
    categoriesBox.querySelectorAll(".cat").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.category === "All"
      );
    });
  }

  renderCatalog();
}

/* ---------- FAVORITES ---------- */

function toggleFavorite(id) {
  if (favorites.has(id)) {
    favorites.delete(id);
  } else {
    favorites.add(id);
  }

  document.querySelectorAll(`[data-fav="${id}"]`).forEach((button) => {
    const product = PRODUCTS.find((item) => item.id === id);

    if (product) {
      setFavButton(
        button,
        favorites.has(id),
        product.name
      );
    }
  });

  if (favCount) {
    favCount.textContent = favorites.size;
  }
}

/* ---------- THEME ---------- */

function toggleTheme() {
  const root = document.documentElement;

  const currentTheme = root.dataset.theme || "dark";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  root.dataset.theme = nextTheme;

  const button = document.querySelector("#theme-toggle");

  if (button) {
    button.textContent = nextTheme === "dark" ? "☀" : "☾";
    button.setAttribute(
      "aria-label",
      nextTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  }
}

/* ---------- SESSION TIMER ---------- */

function formatTime(total) {
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");

  return `${minutes}:${seconds}`;
}

function startSessionTimer() {
  if (!timerEl || sessionTimerId !== null) return;

  sessionTimerId = window.setInterval(() => {
    sessionSeconds += 1;
    timerEl.textContent = formatTime(sessionSeconds);
  }, 1000);
}

/* ---------- EVENTS ---------- */

window.addEventListener("hashchange", renderRoute);

document.querySelector("#explore-btn")?.addEventListener("click", () => {
  navigate("catalog");
});

/* Favorite buttons */

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-fav]");

  if (button) {
    toggleFavorite(Number(button.dataset.fav));
  }
});

/* Category filters */

categoriesBox?.addEventListener("click", (event) => {
  const button = event.target.closest(".cat");

  if (!button) return;

  filters.category = button.dataset.category;

  categoriesBox.querySelectorAll(".cat").forEach((item) => {
    item.classList.toggle("active", item === button);
  });

  renderCatalog();
});

/* Search */

searchInput?.addEventListener("input", () => {
  filters.query = searchInput.value;

  renderCatalog();

  if (getRoute() !== "catalog") {
    navigate("catalog");
  }
});

/* State switcher */

stateButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const state = button.dataset.showState;

    window.clearTimeout(loadingTimeout);

    if (state === "loading") {
      simulateLoading();
    } else if (state === "content") {
      renderCatalog();
    } else {
      renderState(state);
    }
  });
});

/* Refresh catalog */

document.querySelector("#refresh-btn")?.addEventListener(
  "click",
  simulateLoading
);

/* Retry after error */

document.querySelector("#retry-btn")?.addEventListener(
  "click",
  simulateLoading
);

/* Reset filters */

document.querySelector("#reset-filters-btn")?.addEventListener(
  "click",
  resetFilters
);

/* Theme */

document.querySelector("#theme-toggle")?.addEventListener(
  "click",
  toggleTheme
);

/* Contact form */

function setFieldError(input, message) {
  const error = input.parentElement.querySelector(".field-error");

  if (error) {
    error.textContent = message;
    error.classList.toggle("hidden", message === "");
  }

  input.classList.toggle("input-error", message !== "");
  input.setAttribute("aria-invalid", String(message !== ""));
}

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  let firstInvalid = null;

  FORM_RULES.forEach((rule) => {
    const input = form.elements[rule.name];
    const isValid = validateInput(input.value, rule.minLength);

    setFieldError(input, isValid ? "" : rule.message);

    if (!isValid && !firstInvalid) {
      firstInvalid = input;
    }
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  form.reset();

  formStatus?.classList.remove("hidden");

  window.clearTimeout(formStatusTimeout);
  formStatusTimeout = window.setTimeout(() => {
    formStatus?.classList.add("hidden");
  }, 5000);
});

form?.addEventListener("input", (event) => {
  const rule = FORM_RULES.find((item) => item.name === event.target.name);

  if (rule && validateInput(event.target.value, rule.minLength)) {
    setFieldError(event.target, "");
  }
});

/* Static image fallback */

document.querySelectorAll("img[data-fallback]").forEach((image) => {
  image.addEventListener("error", () => {
    image.src = FALLBACK_IMG;
  }, { once: true });
});

/* ---------- INITIALIZATION ---------- */

renderGrid(
  popularGrid,
  PRODUCTS.filter((product) => product.popular).slice(0, 4)
);

renderCatalog();

if (!window.location.hash) {
  window.location.hash = "#/" + DEFAULT_ROUTE;
}

renderRoute();
startSessionTimer();