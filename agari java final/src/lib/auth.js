const ACCESS_TOKEN_KEY = "agrinex_access_token";
const REFRESH_TOKEN_KEY = "agrinex_refresh_token";
const ROLE_KEY = "agrinex_role";
const USER_KEY = "agrinex_user";

const AUTH_API_URL =
  import.meta.env.VITE_AUTH_API_URL ||
  "http://localhost:8081";

function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * Backend role -> frontend role
 *
 * FARMER  -> USER
 * OFFICER -> ADMIN
 * ADMIN   -> ADMIN
 */
function mapRole(role) {
  const normalized = String(role || "").toUpperCase();

  if (normalized === "FARMER") {
    return "USER";
  }

  if (
    normalized === "ADMIN" ||
    normalized === "OFFICER"
  ) {
    return "ADMIN";
  }

  return normalized;
}

/**
 * Store authentication data in browser storage.
 */
function storeAuth(data) {
  if (!isBrowser()) {
    return;
  }

  const frontendRole = mapRole(data.role);

  const user = {
    userId: data.userId,
    fullName: data.fullName,
    email: data.email,
    role: frontendRole,
    backendRole: data.role,
    emailVerified: data.emailVerified,
  };

  if (data.accessToken) {
    localStorage.setItem(
      ACCESS_TOKEN_KEY,
      data.accessToken
    );
  }

  if (data.refreshToken) {
    localStorage.setItem(
      REFRESH_TOKEN_KEY,
      data.refreshToken
    );
  }

  localStorage.setItem(
    ROLE_KEY,
    frontendRole
  );

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(user)
  );

  return user;
}

/**
 * Returns the access token.
 */
export function getAccessToken() {
  if (!isBrowser()) {
    return null;
  }

  return localStorage.getItem(
    ACCESS_TOKEN_KEY
  );
}

/**
 * Returns the refresh token.
 */
export function getRefreshToken() {
  if (!isBrowser()) {
    return null;
  }

  return localStorage.getItem(
    REFRESH_TOKEN_KEY
  );
}

/**
 * Returns the stored user.
 */
export function getCurrentUser() {
  if (!isBrowser()) {
    return null;
  }

  const raw =
    localStorage.getItem(USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error(
      "Invalid stored user data:",
      error
    );

    return null;
  }
}

/**
 * Returns the frontend role.
 */
export function getRole() {
  if (!isBrowser()) {
    return null;
  }

  const storedRole =
    localStorage.getItem(ROLE_KEY);

  if (storedRole) {
    return storedRole;
  }

  const user = getCurrentUser();

  return user?.role || null;
}

/**
 * Returns whether a valid login session is stored.
 */
export function isAuthenticated() {
  return Boolean(
    isBrowser() &&
      getAccessToken()
  );
}

/**
 * Login against the real auth-service.
 */
export async function login(
  email,
  password
) {
  const response = await fetch(
    `${AUTH_API_URL}/api/v1/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  let body = null;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(
      body?.message ||
        body?.data?.message ||
        `Login failed (${response.status})`
    );
  }

  if (!body?.success || !body?.data) {
    throw new Error(
      body?.message ||
        "Invalid response from authentication service."
    );
  }

  const user = storeAuth(body.data);

  if (!user) {
    throw new Error(
      "Unable to store authentication session."
    );
  }

  return user;
}

/**
 * Refresh the access token.
 */
export async function refreshAccessToken() {
  if (!isBrowser()) {
    return null;
  }

  const refreshToken =
    getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(
      `${AUTH_API_URL}/api/v1/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          refreshToken,
        }),
      }
    );

    let body = null;

    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (!response.ok) {
      return null;
    }

    /*
     * Support either:
     *
     * data.accessToken
     *
     * or
     *
     * data = {
     *   accessToken,
     *   refreshToken
     * }
     */
    const data = body?.data;

    if (!data?.accessToken) {
      return null;
    }

    localStorage.setItem(
      ACCESS_TOKEN_KEY,
      data.accessToken
    );

    if (data.refreshToken) {
      localStorage.setItem(
        REFRESH_TOKEN_KEY,
        data.refreshToken
      );
    }

    return data.accessToken;
  } catch (error) {
    console.error(
      "Token refresh failed:",
      error
    );

    return null;
  }
}

/**
 * Logout locally.
 *
 * The current backend does not require a logout endpoint
 * for the frontend session, so we clear the browser session.
 */
export function logout() {
  if (!isBrowser()) {
    return;
  }

  localStorage.removeItem(
    ACCESS_TOKEN_KEY
  );

  localStorage.removeItem(
    REFRESH_TOKEN_KEY
  );

  localStorage.removeItem(
    ROLE_KEY
  );

  localStorage.removeItem(
    USER_KEY
  );
}

/**
 * Clear authentication state.
 */
export function clearAuth() {
  logout();
}