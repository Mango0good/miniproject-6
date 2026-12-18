import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../contexts/AuthContext.js";
import { getUser, logout } from "../../features/mypage/api/mypage.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const data = await getUser();
      setUser(data);
      return data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initializeUser = async () => {
      try {
        const data = await getUser();

        if (isMounted) {
          setUser(data);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const loginState = useCallback(async () => {
    return await fetchUser();
  }, [fetchUser]);

  const logoutState = useCallback(async () => {
    await logout();
    setUser(null);
    return true;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: user !== null,
      loading,
      loginState,
      logoutState,
      fetchUser,
    }),
    [user, loading, loginState, logoutState, fetchUser]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
