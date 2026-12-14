const USER_KEY = "user";

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role?: "student" | "admin";
  createdAt?: string;
}

export const setUser = (user: StoredUser): void => {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = (): StoredUser | null => {
  if (typeof window === "undefined") return null;

  const user = sessionStorage.getItem(USER_KEY);

  if (!user) return null;

  try {
    return JSON.parse(user) as StoredUser;
  } catch {
    return null;
  }
};

export const removeUser = (): void => {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem(USER_KEY);
  // Clean up any legacy localStorage auth keys from older builds
  localStorage.removeItem("token");
  localStorage.removeItem(USER_KEY);
};

export const logout = (): void => {
  if (typeof window === "undefined") return;

  removeUser();
};
