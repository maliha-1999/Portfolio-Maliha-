// Mobile menu toggle
(function () {
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobile-menu");
  const header = document.getElementById("site-header");

  if (!hamburger || !mobileMenu) return;

  const syncMenuTop = () => { if (header) mobileMenu.style.top = header.offsetHeight + "px"; };

  const openMenu = () => {
    hamburger.setAttribute("aria-expanded", "true");
    mobileMenu.setAttribute("aria-hidden", "false");
    mobileMenu.classList.add("open");
    document.body.classList.add("no-scroll");
    syncMenuTop();
  };

  const closeMenu = () => {
    hamburger.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.classList.remove("open");
    if (!document.querySelector(".modal.open")) document.body.classList.remove("no-scroll");
  };

  hamburger.addEventListener("click", () => {
    const expanded = hamburger.getAttribute("aria-expanded") === "true";
    expanded ? closeMenu() : openMenu();
  });

  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

  document.addEventListener("click", (e) => {
    const isOpen = mobileMenu.classList.contains("open");
    if (!isOpen) return;
    if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) closeMenu();
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  window.addEventListener("resize", () => {
    syncMenuTop();
    if (window.innerWidth > 992) closeMenu();
  });
  window.addEventListener("load", syncMenuTop);
})();

// Auth modals + Local demo auth (stores data in localStorage)
(function () {
  const modals = {
    login: document.getElementById("login-modal"),
    signup: document.getElementById("signup-modal"),
    forgot: document.getElementById("forgot-modal"),
  };
  const mobileMenu = document.getElementById("mobile-menu");

  const openModal = (key) => {
    const m = modals[key];
    if (!m) return;
    if (mobileMenu?.classList.contains("open")) {
      mobileMenu.classList.remove("open");
      mobileMenu.setAttribute("aria-hidden", "true");
      document.getElementById("hamburger")?.setAttribute("aria-expanded", "false");
    }
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  };

  const closeModal = (m) => {
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
    const anyModalOpen = !!document.querySelector(".modal.open");
    const menuOpen = mobileMenu?.classList.contains("open");
    if (!anyModalOpen && !menuOpen) document.body.classList.remove("no-scroll");
  };

  // Open modal triggers
  document.querySelectorAll('a[href="#login"], [data-open="login"]').forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); openModal("login"); })
  );
  document.querySelectorAll('a[href="#signup"], [data-open="signup"]').forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); openModal("signup"); })
  );
  document.querySelectorAll('a[href="#forgot"], [data-open="forgot"]').forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); openModal("forgot"); })
  );

  // Close controls
  Object.values(modals).forEach((m) => {
    if (!m) return;
    m.addEventListener("click", (e) => { if (e.target.classList.contains("modal")) closeModal(m); });
    m.querySelector(".modal-close")?.addEventListener("click", () => closeModal(m));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = document.querySelectorAll(".modal.open");
    const last = open[open.length - 1];
    if (last) closeModal(last);
  });

  // Show/hide password
  document.querySelectorAll(".toggle-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.querySelector(btn.getAttribute("data-target"));
      if (!target) return;
      const isPw = target.type === "password";
      target.type = isPw ? "text" : "password";
      btn.innerHTML = isPw ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
    });
  });

  // LocalStorage helpers (demo only)
  const USERS_KEY = "m_users_v1";
  const CURRENT_KEY = "m_current_user_v1";
  const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
  const setUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
  const setCurrent = (user) => localStorage.setItem(CURRENT_KEY, JSON.stringify(user));
  const getCurrent = () => JSON.parse(localStorage.getItem(CURRENT_KEY) || "null");

  const setMsg = (el, type, text) => {
    if (!el) return;
    el.className = "form-msg " + (type || "");
    el.textContent = text || "";
  };

  // Login
  document.getElementById("login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = document.getElementById("login-msg");
    const email = (document.getElementById("login-email")?.value || "").trim().toLowerCase();
    const password = document.getElementById("login-password")?.value || "";

    const users = getUsers();
    const user = users[email];
    if (!user || user.password !== password) {
      setMsg(msg, "error", "Invalid email or password.");
      return;
    }
    setCurrent(user);
    setMsg(msg, "success", "Logged in successfully!");
    setTimeout(() => closeModal(modals.login), 500);
  });

  // Signup
  document.getElementById("signup-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = document.getElementById("signup-msg");
    const firstName = (document.getElementById("first-name")?.value || "").trim();
    const lastName = (document.getElementById("last-name")?.value || "").trim();
    const email = (document.getElementById("signup-email")?.value || "").trim().toLowerCase();
    const password = document.getElementById("signup-password")?.value || "";

    if (password.length < 6) {
      setMsg(msg, "error", "Password must be at least 6 characters.");
      return;
    }
    const users = getUsers();
    if (users[email]) {
      setMsg(msg, "error", "This email is already registered.");
      return;
    }
    const user = { firstName, lastName, email, password };
    users[email] = user;
    setUsers(users);
    setCurrent(user);
    setMsg(msg, "success", "Account created!");
    setTimeout(() => {
      closeModal(modals.signup);
      // Bring user to login with pre-filled email (optional)
      const loginEmail = document.getElementById("login-email");
      if (loginEmail) loginEmail.value = email;
      openModal("login");
    }, 500);
  });

  // Forgot password (demo)
  document.getElementById("forgot-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = document.getElementById("forgot-msg");
    const email = (document.getElementById("forgot-email")?.value || "").trim().toLowerCase();
    const users = getUsers();
    if (!users[email]) {
      setMsg(msg, "error", "No account found with that email.");
      return;
    }
    setMsg(msg, "success", "Reset link sent to your email (demo).");
    setTimeout(() => { closeModal(modals.forgot); openModal("login"); }, 800);
  });

  // Prefill login email if user exists
  const current = getCurrent();
  if (current?.email) {
    const loginEmail = document.getElementById("login-email");
    if (loginEmail) loginEmail.value = current.email;
  }
})();

// Typing effect
const typedText = document.getElementById("typed-text");
const textArray = ["ML • NLP • Linux", "Research • Web Development", "AI for Healthcare"];
let textIndex = 0, charIndex = 0;
function typeEffect() {
  if (!typedText) return;
  if (charIndex < textArray[textIndex].length) {
    typedText.textContent += textArray[textIndex][charIndex];
    charIndex++;
    setTimeout(typeEffect, 100);
  } else {
    setTimeout(eraseEffect, 1500);
  }
}
function eraseEffect() {
  if (!typedText) return;
  if (charIndex > 0) {
    typedText.textContent = textArray[textIndex].substring(0, charIndex - 1);
    charIndex--;
    setTimeout(eraseEffect, 50);
  } else {
    textIndex = (textIndex + 1) % textArray.length;
    setTimeout(typeEffect, 300);
  }
}
document.addEventListener("DOMContentLoaded", () => setTimeout(typeEffect, 500));

// Reveal on scroll
const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("active");
    });
  },
  { threshold: 0.15 }
);
reveals.forEach((r) => observer.observe(r));

// Footer year update
const footerYear = document.getElementById("year");
if (footerYear) footerYear.textContent = new Date().getFullYear();