const app = document.getElementById("app");
const navLinks = document.getElementById("nav-links");

const state = {
  user: null,
  token: null,
  theme: "light",
};

function loadSession() {
  const stored = localStorage.getItem("show-linker-session");
  if (!stored) {
    return;
  }
  try {
    const parsed = JSON.parse(stored);
    state.user = parsed.user || null;
    state.token = parsed.token || null;
    state.theme = parsed.theme || "light";
  } catch (error) {
    localStorage.removeItem("show-linker-session");
  }
}

function saveSession(user, token) {
  state.user = user;
  state.token = token;
  localStorage.setItem(
    "show-linker-session",
    JSON.stringify({ user, token, theme: state.theme })
  );
}

function clearSession() {
  state.user = null;
  state.token = null;
  localStorage.setItem(
    "show-linker-session",
    JSON.stringify({ user: null, token: null, theme: state.theme })
  );
}

function applyTheme() {
  if (state.theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  const stored = localStorage.getItem("show-linker-session");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      localStorage.setItem(
        "show-linker-session",
        JSON.stringify({ ...parsed, theme: state.theme })
      );
    } catch (error) {
      localStorage.setItem(
        "show-linker-session",
        JSON.stringify({ user: state.user, token: state.token, theme: state.theme })
      );
    }
  } else {
    localStorage.setItem(
      "show-linker-session",
      JSON.stringify({ user: state.user, token: state.token, theme: state.theme })
    );
  }
}

function isAdmin() {
  return state.user && state.user.level >= 2;
}

function isSuperAdmin() {
  return state.user && state.user.level >= 3;
}

function setNotice(noticeBox, type, message, autoClear = false) {
  if (!noticeBox) {
    return;
  }
  noticeBox.textContent = message;
  noticeBox.className = `notice ${type}`;
  noticeBox.style.display = "block";
  if (autoClear) {
    setTimeout(() => {
      noticeBox.textContent = "";
      noticeBox.className = "notice";
      noticeBox.style.display = "none";
    }, 3000);
  }
}

function clearNotice(noticeBox) {
  if (!noticeBox) {
    return;
  }
  noticeBox.textContent = "";
  noticeBox.className = "notice";
  noticeBox.style.display = "none";
}

function attachNoticeClearing(form, noticeBox) {
  form.addEventListener("input", () => clearNotice(noticeBox));
  form.addEventListener("reset", () => clearNotice(noticeBox));
}

async function apiFetch(path, options = {}) {
  const headers = options.headers ? { ...options.headers } : {};
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  if (!headers["Content-Type"] && options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(path, { ...options, headers });
  if (response.status === 401) {
    clearSession();
    renderNav();
    navigate("/login", "Your session expired. Please log in again.");
    throw new Error("Session expired");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.detail || "Request failed";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function navigate(path, flashMessage) {
  history.pushState({}, "", path);
  renderRoute(flashMessage);
}

function renderNav() {
  navLinks.innerHTML = "";
  const links = [];
  const themeButton = document.createElement("button");
  themeButton.className = "theme-toggle";
  themeButton.type = "button";
  themeButton.setAttribute("aria-label", "Toggle dark mode");
  themeButton.title = "Toggle theme";
  themeButton.setAttribute(
    "aria-pressed",
    state.theme === "dark" ? "true" : "false"
  );
  themeButton.innerHTML = `
    <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>
    </svg>
    <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z"></path>
    </svg>
  `;
  themeButton.addEventListener("click", () => {
    toggleTheme();
    themeButton.setAttribute(
      "aria-pressed",
      state.theme === "dark" ? "true" : "false"
    );
  });
  navLinks.appendChild(themeButton);
  if (state.user) {
    links.push({ label: "Profile", href: "/profile" });
  }
  if (isAdmin()) {
    links.push({ label: "Admin", href: "/admin" });
  }
  if (!state.user) {
    links.push({ label: "Login", href: "/login" });
  } else {
    links.push({ label: "Logout", href: "#logout", action: handleLogout });
  }

  links.forEach((link) => {
    if (link.action) {
      const button = document.createElement("button");
      button.textContent = link.label;
      button.addEventListener("click", link.action);
      navLinks.appendChild(button);
    } else {
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.textContent = link.label;
      anchor.dataset.link = "true";
      navLinks.appendChild(anchor);
    }
  });
}

async function handleLogout() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } catch (error) {
    // Ignore logout errors
  }
  clearSession();
  renderNav();
  navigate("/");
}

function renderHome() {
  app.innerHTML = "";
  const card = document.createElement("section");
  card.className = "card";
  const title = document.createElement("h1");
  title.textContent = "Show Linker";
  const copy = document.createElement("p");
  copy.textContent = state.user
    ? `Welcome back, ${state.user.username}.`
    : "Log in to manage users and explore admin tools.";
  card.appendChild(title);
  card.appendChild(copy);
  app.appendChild(card);
}

function renderLogin(flashMessage) {
  app.innerHTML = "";
  const card = document.createElement("section");
  card.className = "card";

  const title = document.createElement("h2");
  title.textContent = "Log in";

  const notice = document.createElement("div");
  notice.className = "notice";
  notice.style.display = "none";

  if (flashMessage) {
    setNotice(notice, "error", flashMessage);
  }

  const form = document.createElement("form");
  form.innerHTML = `
    <div class="form-field">
      <label for="login-username">Username</label>
      <input id="login-username" name="username" type="text" required />
    </div>
    <div class="form-field">
      <label for="login-password">Password</label>
      <input id="login-password" name="password" type="password" required />
      <div class="toggle-row">
        <input id="login-show" type="checkbox" />
        <label for="login-show">Show password</label>
      </div>
    </div>
    <div class="form-actions">
      <button class="primary" type="submit" disabled>Log in</button>
      <button class="secondary" type="reset">Cancel</button>
    </div>
  `;

  const submitButton = form.querySelector("button.primary");
  const usernameInput = form.querySelector("#login-username");
  const passwordInput = form.querySelector("#login-password");
  const toggle = form.querySelector("#login-show");

  const updateDisabled = () => {
    submitButton.disabled = !usernameInput.value || !passwordInput.value;
  };

  toggle.addEventListener("change", () => {
    passwordInput.type = toggle.checked ? "text" : "password";
  });

  form.addEventListener("input", updateDisabled);
  form.addEventListener("reset", () => {
    updateDisabled();
    passwordInput.type = "password";
    toggle.checked = false;
    createWrapper.style.display = "none";
  });
  attachNoticeClearing(form, notice);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearNotice(notice);
    try {
      const payload = {
        username: usernameInput.value.trim(),
        password: passwordInput.value,
      };
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      saveSession(data.user, data.access_token);
      renderNav();
      navigate("/");
    } catch (error) {
      setNotice(notice, "error", error.message);
    }
  });

  card.appendChild(title);
  card.appendChild(notice);
  card.appendChild(form);
  app.appendChild(card);
}

function renderAdmin() {
  app.innerHTML = "";
  if (!state.user) {
    navigate("/login");
    return;
  }
  if (!isAdmin()) {
    const card = document.createElement("section");
    card.className = "card";
    const title = document.createElement("h2");
    title.textContent = "Admin";
    const copy = document.createElement("p");
    copy.textContent = "You do not have access to this area.";
    card.appendChild(title);
    card.appendChild(copy);
    app.appendChild(card);
    return;
  }

  const card = document.createElement("section");
  card.className = "card";
  const title = document.createElement("h2");
  title.textContent = "User Administration";

  const notice = document.createElement("div");
  notice.className = "notice";
  notice.style.display = "none";

  const toggleButton = document.createElement("button");
  toggleButton.className = "secondary";
  toggleButton.textContent = "Add user";

  const createWrapper = document.createElement("div");
  createWrapper.style.display = "none";

  const updateToggleLabel = () => {
    toggleButton.textContent =
      createWrapper.style.display === "none" ? "Add user" : "Close";
  };

  const form = document.createElement("form");
  form.innerHTML = `
    <div class="form-field">
      <label for="create-username">Username</label>
      <input id="create-username" name="username" type="text" required />
    </div>
    <div class="form-field">
      <label for="create-email">Email</label>
      <input id="create-email" name="email" type="email" required />
    </div>
    <div class="form-field">
      <label for="create-password">Password</label>
      <input id="create-password" name="password" type="password" required />
      <div class="toggle-row">
        <input id="create-show" type="checkbox" />
        <label for="create-show">Show password</label>
      </div>
    </div>
    <div class="form-actions">
      <button class="primary" type="submit" disabled>Create user</button>
      <button class="secondary" type="reset">Cancel</button>
    </div>
  `;

  const submitButton = form.querySelector("button.primary");
  const usernameInput = form.querySelector("#create-username");
  const emailInput = form.querySelector("#create-email");
  const passwordInput = form.querySelector("#create-password");
  const toggle = form.querySelector("#create-show");

  const updateDisabled = () => {
    submitButton.disabled =
      !usernameInput.value || !emailInput.value || !passwordInput.value;
  };

  toggle.addEventListener("change", () => {
    passwordInput.type = toggle.checked ? "text" : "password";
  });

  form.addEventListener("input", updateDisabled);
  form.addEventListener("reset", () => {
    updateDisabled();
    passwordInput.type = "password";
    toggle.checked = false;
    createWrapper.style.display = "none";
    updateToggleLabel();
  });
  attachNoticeClearing(form, notice);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearNotice(notice);
    try {
      const payload = {
        username: usernameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value,
      };
      await apiFetch("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      form.reset();
      setNotice(notice, "success", "User created.", true);
      await loadUsers();
    } catch (error) {
      setNotice(notice, "error", error.message);
    }
  });

  toggleButton.addEventListener("click", () => {
    createWrapper.style.display =
      createWrapper.style.display === "none" ? "block" : "none";
    updateToggleLabel();
  });

  createWrapper.appendChild(form);

  const table = document.createElement("table");
  table.className = "user-table";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Username</th>
        <th>Email</th>
        <th>Level</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;

  async function loadUsers() {
    const tbody = table.querySelector("tbody");
    tbody.innerHTML = "";
    try {
      const users = await apiFetch("/api/admin/users");
      users.forEach((user) => {
        const row = document.createElement("tr");
        const actionCell = document.createElement("td");
        if (isSuperAdmin() && user.level < 3) {
          const select = document.createElement("select");
          [1, 2].forEach((level) => {
            const option = document.createElement("option");
            option.value = level;
            option.textContent = level === 1 ? "User" : "Admin";
            if (user.level === level) {
              option.selected = true;
            }
            select.appendChild(option);
          });
          const saveButton = document.createElement("button");
          saveButton.className = "secondary";
          saveButton.textContent = "Update";
          saveButton.addEventListener("click", async () => {
            try {
              await apiFetch(`/api/admin/users/${user.uuid}/level`, {
                method: "PATCH",
                body: JSON.stringify({ level: Number(select.value) }),
              });
              setNotice(notice, "success", "User level updated.", true);
              await loadUsers();
            } catch (error) {
              setNotice(notice, "error", error.message);
            }
          });
          actionCell.appendChild(select);
          actionCell.appendChild(saveButton);
        } else {
          actionCell.textContent = user.level >= 3 ? "Superadmin" : "";
        }
        row.innerHTML = `
          <td><a href="/admin/users/${user.uuid}" data-link>${user.username}</a></td>
          <td>${user.email}</td>
          <td>${user.level}</td>
        `;
        row.appendChild(actionCell);
        tbody.appendChild(row);
      });
    } catch (error) {
      setNotice(notice, "error", error.message);
    }
  }

  card.appendChild(title);
  card.appendChild(notice);
  card.appendChild(toggleButton);
  card.appendChild(createWrapper);
  card.appendChild(table);
  app.appendChild(card);

  loadUsers();
}

function renderAdminUserProfile(userUuid) {
  app.innerHTML = "";
  if (!state.user) {
    navigate("/login");
    return;
  }
  if (!isAdmin()) {
    const card = document.createElement("section");
    card.className = "card";
    const title = document.createElement("h2");
    title.textContent = "Admin";
    const copy = document.createElement("p");
    copy.textContent = "You do not have access to this area.";
    card.appendChild(title);
    card.appendChild(copy);
    app.appendChild(card);
    return;
  }

  const card = document.createElement("section");
  card.className = "card";
  const breadcrumbs = document.createElement("div");
  breadcrumbs.className = "breadcrumbs";
  breadcrumbs.innerHTML = `
    <a href="/" data-link>Home</a>
    <span>/</span>
    <a href="/admin" data-link>Admin</a>
    <span>/</span>
    <span class="crumb-current">User</span>
  `;
  const title = document.createElement("h2");
  title.textContent = "User Profile";

  const notice = document.createElement("div");
  notice.className = "notice";
  notice.style.display = "none";

  const table = document.createElement("table");
  table.className = "user-table";

  const levelForm = document.createElement("form");
  levelForm.className = "level-form";
  levelForm.style.display = "none";
  levelForm.innerHTML = `
    <label for="admin-level-select">User level</label>
    <select id="admin-level-select" name="level">
      <option value="1">User</option>
      <option value="2">Admin</option>
    </select>
    <button class="secondary" type="submit">Update level</button>
  `;
  const levelSelect = levelForm.querySelector("#admin-level-select");
  const levelButton = levelForm.querySelector("button");

  const backButton = document.createElement("button");
  backButton.className = "secondary";
  backButton.type = "button";
  backButton.textContent = "Back to users";
  backButton.addEventListener("click", () => navigate("/admin"));

  const levelLabel = (level) => {
    if (level === 3) return "Superadmin";
    if (level === 2) return "Admin";
    return "User";
  };

  const loadUser = async () => {
    try {
      const profile = await apiFetch(`/api/admin/users/${userUuid}`);
      const crumbCurrent = breadcrumbs.querySelector(".crumb-current");
      if (crumbCurrent) {
        crumbCurrent.textContent = profile.username;
      }
      table.innerHTML = `
        <tbody>
          <tr><th>Username</th><td>${profile.username}</td></tr>
          <tr><th>Email</th><td>${profile.email}</td></tr>
          <tr><th>UUID</th><td>${profile.uuid}</td></tr>
          <tr><th>ID</th><td>${profile.id}</td></tr>
          <tr><th>Level</th><td>${levelLabel(profile.level)}</td></tr>
        </tbody>
      `;
      if (isSuperAdmin() && profile.level < 3) {
        levelSelect.value = String(profile.level);
        levelButton.disabled = true;
        levelForm.style.display = "flex";
      } else {
        levelForm.style.display = "none";
      }
    } catch (error) {
      setNotice(notice, "error", error.message);
    }
  };

  levelForm.addEventListener("change", () => {
    levelButton.disabled = false;
  });

  levelForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await apiFetch(`/api/admin/users/${userUuid}/level`, {
        method: "PATCH",
        body: JSON.stringify({ level: Number(levelSelect.value) }),
      });
      setNotice(notice, "success", "User level updated.", true);
      levelButton.disabled = true;
      await loadUser();
    } catch (error) {
      setNotice(notice, "error", error.message);
    }
  });

  card.appendChild(breadcrumbs);
  card.appendChild(title);
  card.appendChild(notice);
  card.appendChild(table);
  card.appendChild(levelForm);
  card.appendChild(backButton);
  app.appendChild(card);
  loadUser();
}

function renderProfile() {
  app.innerHTML = "";
  if (!state.user) {
    navigate("/login");
    return;
  }

  const card = document.createElement("section");
  card.className = "card";
  const title = document.createElement("h2");
  title.textContent = "Profile";

  const notice = document.createElement("div");
  notice.className = "notice";
  notice.style.display = "none";

  const table = document.createElement("table");
  table.className = "user-table";

  const levelLabel = (level) => {
    if (level === 3) return "Superadmin";
    if (level === 2) return "Admin";
    return "User";
  };

  const loadProfile = async () => {
    try {
      const profile = await apiFetch("/api/profile");
      table.innerHTML = `
        <tbody>
          <tr><th>UUID</th><td>${profile.uuid}</td></tr>
          <tr><th>Username</th><td>${profile.username}</td></tr>
          <tr><th>Email</th><td>${profile.email}</td></tr>
          <tr><th>Level</th><td>${levelLabel(profile.level)}</td></tr>
        </tbody>
      `;
    } catch (error) {
      setNotice(notice, "error", error.message);
    }
  };

  card.appendChild(title);
  card.appendChild(notice);
  card.appendChild(table);
  app.appendChild(card);
  loadProfile();
}

function renderRoute(flashMessage) {
  const path = window.location.pathname;
  if (path === "/login") {
    renderLogin(flashMessage);
  } else if (path.startsWith("/admin/users/")) {
    const userUuid = path.split("/").pop();
    if (userUuid) {
      renderAdminUserProfile(userUuid);
    } else {
      renderAdmin();
    }
  } else if (path === "/profile") {
    renderProfile();
  } else if (path === "/admin") {
    renderAdmin();
  } else {
    renderHome();
  }
}

window.addEventListener("popstate", () => renderRoute());

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-link]");
  if (!link) {
    return;
  }
  event.preventDefault();
  navigate(link.getAttribute("href"));
});

loadSession();
applyTheme();
renderNav();
renderRoute();
