export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role?: "student" | "admin";
};

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export async function getUserFromRequest(
  req: Request
): Promise<AuthUser | null> {
  const authorization = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");

  if ((!authorization || !authorization.startsWith("Bearer ")) && !cookie) {
    return null;
  }

  try {
    const headers: Record<string, string> = {};
    if (authorization && authorization.startsWith("Bearer ")) {
      headers.Authorization = authorization;
    }
    if (cookie) {
      headers.Cookie = cookie;
    }

    const response = await fetch(`${API_BASE}/api/auth/me`, {
      headers,
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = await response.json();
    const user = data.user ?? data;
    const id = user?.id ?? user?._id;

    if (!id) return null;

    return {
      id: String(id),
      name: String(user.name ?? ""),
      email: String(user.email ?? ""),
      role: user.role === "admin" ? "admin" : "student",
    };
  } catch {
    return null;
  }
}
