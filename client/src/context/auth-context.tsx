"use client";

import React from "react";
import { HttpStatusCode } from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { getProfileDataAction } from "@/actions/index.action";
import api from "@/lib/axios-client";
import { UserType } from "@/types";

interface AuthContextType {
  user: UserType | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  fetchUser: async () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = React.useState<UserType | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      setUser(await getProfileDataAction());
    } catch (error) {
      console.log("Fetch User Error");
      console.log(error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    const token = Cookies.get("accessToken");
    if (token) {
      fetchUser();
    }
  }, []);

  const router = useRouter();

  const logout = async () => {
    setIsLoading(true);
    try {
      const result = await api.get(`/auth/logout`);

      if (result.status !== HttpStatusCode.Ok) {
        toast.error("Logout error", {
          description: "Internal server error.",
        });
        return;
      }

      setUser(null);
      Cookies.remove("accessToken");
      router.push("/login");
    } catch (error) {
      console.log("Logout Error");
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    fetchUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => React.useContext(AuthContext);
