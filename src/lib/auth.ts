type BasicSession = {
  user: {
    id: string;
    email?: string;
    role?: string;
  };
};

export async function requireSession() {
  const session: BasicSession = {
    user: {
      id: "dev-user",
      email: "dev@example.com",
      role: "HR_ADMIN",
    },
  };
  return session as any;
}

export async function requireRole(roles: string[]) {
  const primaryRole = roles[0] ?? "HR_ADMIN";
  const session: BasicSession = {
    user: {
      id: "dev-user",
      email: "dev@example.com",
      role: primaryRole,
    },
  };
  return session as any;
}

export async function requireAdmin() {
  return requireRole(["HR_ADMIN"]);
}

