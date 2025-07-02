import { useState } from "react";

// Mock auth hook - in production this would integrate with your auth system
export function useAuth() {
  const [user] = useState({
    id: 1,
    name: "Admin User",
    username: "admin",
    role: "admin",
  });

  const [isAuthenticated] = useState(true);

  return {
    user,
    isAuthenticated,
    login: () => {},
    logout: () => {},
  };
}
