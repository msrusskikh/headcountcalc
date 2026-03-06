export async function auth() {
  // Auth is disabled in this demo.
  return null;
}

export const handlers = {
  GET: async () =>
    new Response("Auth disabled", {
      status: 404,
      statusText: "Not Found",
    }),
  POST: async () =>
    new Response("Auth disabled", {
      status: 404,
      statusText: "Not Found",
    }),
};

export async function signIn() {
  throw new Error("Auth is disabled in this environment.");
}

export async function signOut() {
  throw new Error("Auth is disabled in this environment.");
}

