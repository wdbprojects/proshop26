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
    const text = await response.text();
    let data: { error?: unknown; message?: unknown } | null = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const msg =
        typeof data?.error === "string"
          ? data.error
          : typeof data?.message === "string"
            ? data.message
            : "No se pudo completar la solicitud. Intente de nuevo. ";
      throw new Error(msg);
    }
    return data as T;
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
