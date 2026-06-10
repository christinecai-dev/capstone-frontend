import axios from "axios";

export const API_BASE_URL = "https://capstone-backend-8wog.onrender.com/api";
const CACHE_TTL_MS = 30000;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

const responseCache = new Map();
const inflightRequests = new Map();

function clearApiCache() {
  responseCache.clear();
  inflightRequests.clear();
}

function invalidateCache(keys) {
  keys.forEach((key) => {
    responseCache.delete(key);
    inflightRequests.delete(key);
  });
}

async function getCachedResource(cacheKey, requestFn) {
  const now = Date.now();
  const cachedEntry = responseCache.get(cacheKey);

  if (cachedEntry && now - cachedEntry.timestamp < CACHE_TTL_MS) {
    return {
      ...cachedEntry.response,
      data: cachedEntry.response.data,
    };
  }

  const inflightRequest = inflightRequests.get(cacheKey);

  if (inflightRequest) {
    return inflightRequest;
  }

  const request = requestFn()
    .then((response) => {
      responseCache.set(cacheKey, {
        timestamp: Date.now(),
        response: {
          ...response,
          data: response.data,
        },
      });
      inflightRequests.delete(cacheKey);
      return response;
    })
    .catch((error) => {
      inflightRequests.delete(cacheKey);
      throw error;
    });

  inflightRequests.set(cacheKey, request);
  return request;
}

export function setAuthToken(token) {
  clearApiCache();

  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export const authApi = {
  login: (payload) => api.post("/auth/login", payload),
  register: (payload) => api.post("/auth/register", payload),
};

export const horsesApi = {
  getAll: () => getCachedResource("horses", () => api.get("/horses")),
  create: async (payload) => {
    const response = await api.post("/horses", payload);
    invalidateCache(["horses"]);
    return response;
  },
  update: async (id, payload) => {
    const response = await api.put(`/horses/${id}`, payload);
    invalidateCache(["horses"]);
    return response;
  },
  remove: async (id) => {
    const response = await api.delete(`/horses/${id}`);
    invalidateCache(["horses"]);
    return response;
  },
};

export const eventsApi = {
  getAll: () => getCachedResource("events", () => api.get("/events")),
  create: async (payload) => {
    const response = await api.post("/events", payload);
    invalidateCache(["events"]);
    return response;
  },
  update: async (id, payload) => {
    const response = await api.put(`/events/${id}`, payload);
    invalidateCache(["events"]);
    return response;
  },
  remove: async (id) => {
    const response = await api.delete(`/events/${id}`);
    invalidateCache(["events"]);
    return response;
  },
};

export const lessonsApi = {
  getAll: () => getCachedResource("lessons", () => api.get("/lessons")),
  create: async (payload) => {
    const response = await api.post("/lessons", payload);
    invalidateCache(["lessons"]);
    return response;
  },
  update: async (id, payload) => {
    const response = await api.put(`/lessons/${id}`, payload);
    invalidateCache(["lessons"]);
    return response;
  },
  remove: async (id) => {
    const response = await api.delete(`/lessons/${id}`);
    invalidateCache(["lessons"]);
    return response;
  },
};

export const showsApi = {
  getAll: () => getCachedResource("shows", () => api.get("/shows")),
  create: async (payload) => {
    const response = await api.post("/shows", payload);
    invalidateCache(["shows"]);
    return response;
  },
  update: async (id, payload) => {
    const response = await api.put(`/shows/${id}`, payload);
    invalidateCache(["shows"]);
    return response;
  },
  remove: async (id) => {
    const response = await api.delete(`/shows/${id}`);
    invalidateCache(["shows"]);
    return response;
  },
};

export const expensesApi = {
  getAll: () => getCachedResource("expenses", () => api.get("/expenses")),
  getMonthly: () => getCachedResource("expenses_monthly", () => api.get("/expenses/monthly")),
  getYearly: () => getCachedResource("expenses_yearly", () => api.get("/expenses/yearly")),
  create: async (payload) => {
    const response = await api.post("/expenses", payload);
    invalidateCache(["expenses", "expenses_monthly", "expenses_yearly"]);
    return response;
  },
  update: async (id, payload) => {
    const response = await api.put(`/expenses/${id}`, payload);
    invalidateCache(["expenses", "expenses_monthly", "expenses_yearly"]);
    return response;
  },
  remove: async (id) => {
    const response = await api.delete(`/expenses/${id}`);
    invalidateCache(["expenses", "expenses_monthly", "expenses_yearly"]);
    return response;
  },
};

export default api;
