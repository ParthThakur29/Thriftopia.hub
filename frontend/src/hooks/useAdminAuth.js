import { useState, useCallback } from "react";
import { login as apiLogin } from "../api/client.js";

const TOKEN_KEY = "goodbones_admin_token";

export default function useAdminAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!sessionStorage.getItem(TOKEN_KEY));
  const [error, setError] = useState(false);

  const login = useCallback(async (username, password) => {
    try {
      const { access_token } = await apiLogin(username, password);
      sessionStorage.setItem(TOKEN_KEY, access_token);
      setIsLoggedIn(true);
      setError(false);
      return true;
    } catch {
      setError(true);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setIsLoggedIn(false);
  }, []);

  return { isLoggedIn, login, logout, error, setError };
}
