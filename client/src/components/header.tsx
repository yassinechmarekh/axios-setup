"use client";

import { Button } from "./ui/button";
import { useAuth } from "@/context/auth-context";

const Header = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  return (
    <div className={"flex justify-between items-center py-4"}>
      <h1 className={"text-2xl font-bold"}>Logo</h1>
      {isAuthenticated && user &&
        (isLoading ? (
          <span>Loading...</span>
        ) : (
          <div className={"flex items-center gap-2"}>
            <h1 className={"text-sm"}>Hi {user.username}</h1>
            <Button
              variant={"outline"}
              size={"sm"}
              className={"text-xs rounded-full px-4"}
              onClick={logout}
            >
              Logout
            </Button>
          </div>
        ))}
    </div>
  );
};

export default Header;
