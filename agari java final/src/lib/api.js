
const API_BASE_URLS = {
  auth: import.meta.env.VITE_AUTH_API_URL || "http://localhost:8081",
  core: import.meta.env.VITE_CORE_API_URL || "http://localhost:8080",
  admin: import.meta.env.VITE_ADMIN_API_URL || "http://localhost:8083",
};

export function getApiBase(service = "core") {
  return API_BASE_URLS[service] || API_BASE_URLS.core;
}

export function getAccessToken() {
  return localStorage.getItem("agrinex_access_token");
}

export function getRefreshToken() {
  return localStorage.getItem("agrinex_refresh_token");
}

export function getStoredUser() {
  const raw = localStorage.getItem("agrinex_user");

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuthStorage() {
  localStorage.removeItem("agrinex_access_token");
  localStorage.removeItem("agrinex_refresh_token");
  localStorage.removeItem("agrinex_role");
  localStorage.removeItem("agrinex_user");
}

export async function apiFetch(
  path,
  options = {},
  service = "core"
) {
  const headers = new Headers(options.headers || {});
  const token = getAccessToken();

  /*
   * Automatically add JSON Content-Type when a request
   * has a body and the body is not FormData.
   *
   * JSON.stringify(...) returns a string, so we must NOT
   * exclude string bodies here.
   */
  if (
    !headers.has("Content-Type") &&
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  // Ask the backend for JSON by default.
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  // Automatically attach JWT.
  if (
    token &&
    !headers.has("Authorization")
  ) {
    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  const response = await fetch(
    `${getApiBase(service)}${path}`,
    {
      ...options,
      headers,
    }
  );

  if (response.status === 401) {
    throw new Error("UNAUTHORIZED");
  }

  const contentType =
    response.headers.get("content-type") || "";

  const payload =
    contentType.includes("application/json")
      ? await response.json()
      : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object"
        ? payload?.message ||
          payload?.error ||
          "Request failed"
        : payload || "Request failed";

    throw new Error(message);
  }

  return payload;
}

// ==================================================
// FARM
// ==================================================

export async function createFarm(farmData) {
  if (!getAccessToken()) {
    throw new Error(
      "Please login again. Access token not found."
    );
  }

  const result = await apiFetch(
    "/api/v1/farms",
    {
      method: "POST",

      body: JSON.stringify({
        farmName: farmData.farmName,

        village:
          farmData.village?.trim() || null,

        district:
          farmData.district?.trim() || null,

        state:
          farmData.state?.trim() ||
          "Tamil Nadu",

        latitude:
          farmData.latitude !== "" &&
          farmData.latitude !== null &&
          farmData.latitude !== undefined
            ? Number(farmData.latitude)
            : null,

        longitude:
          farmData.longitude !== "" &&
          farmData.longitude !== null &&
          farmData.longitude !== undefined
            ? Number(farmData.longitude)
            : null,

        areaAcres:
          Number(farmData.areaAcres),

        primaryCrop:
          farmData.primaryCrop?.trim() || null,

        soilType:
          farmData.soilType?.trim() || null,

        irrigationType:
          farmData.irrigationType?.trim() || null,
      }),
    },
    "core"
  );

  if (!result?.success) {
    throw new Error(
      result?.message ||
        "Failed to create farm."
    );
  }

  return result.data;
}

export async function getAdminFarms() {
  const result = await apiFetch(
    "/api/v1/admin/farms",
    {
      method: "GET",
    },
    "admin"
  );

  if (!result?.success) {
    throw new Error(
      result?.message || "Failed to load farm records."
    );
  }

  return result.data || [];
}