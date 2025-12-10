import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";

interface UserProfile {
  role: "seller" | "client" | null;
}

export function useUserRole() {
  const { user, isPending } = useAuth();
  const [role, setRole] = useState<"seller" | "client" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!user) {
      setRole(null);
      setLoading(false);
      return;
    }

    const fetchRole = async () => {
      try {
        const response = await fetch("/api/profile");
        const profile: UserProfile = await response.json();
        setRole(profile.role);
      } catch (error) {
        console.error("Error fetching user role:", error);
        setRole(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRole();
  }, [user, isPending]);

  return { role, loading, isSeller: role === "seller", isClient: role === "client" };
}
