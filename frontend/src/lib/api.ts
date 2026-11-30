const base = process.env.NEXT_PUBLIC_API_URL ?? "";

// API FETCH

export const apiFetch = async <T = unknown>(
  path: string,
  opts: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  },
): Promise<T> => {
  const { method = "GET", body } = opts;

  try {
    const response = await fetch(`${base}${path}`, {
      method: method,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(opts.headers || {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    if (!response.ok) {
      const msg =
        typeof data?.error === "string"
          ? data.error
          : typeof data?.message === "string"
            ? data.message
            : response.statusText;
      const err = new Error(
        typeof msg === "string" ? msg : "La solicitud falló",
      );
      throw err;
    }
    return data;
  } catch (err) {
    console.log(`Error from apiFetch catch(): ${err}`);
    if (err instanceof TypeError) {
      throw new Error(
        "No se pudo conectar con el servidor. Revise su conexión e inténtelo de nuevo.",
      );
    }
    throw err;
  }
};

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
