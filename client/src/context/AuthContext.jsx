import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import apiClient from "../api/client";
import { auth, googleProvider } from "../config/firebase";

const AuthContext = createContext(null);
const TOKEN_KEY = "testpilot_token";

export const getAuthErrorMessage = (error) => {
  const code = error?.code || "";

  const messages = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/email-already-in-use": "This email is already registered.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/popup-closed-by-user": "Google login was cancelled.",
    "auth/popup-blocked": "Your browser blocked the Google login popup.",
    "auth/network-request-failed": "Network error. Please try again.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/operation-not-allowed": "This login method is not enabled.",
    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another login method.",
  };

  if (error?.code === "ERR_NETWORK") {
    return "Cannot reach the API server. Check that the backend is running and VITE_API_URL is correct.";
  }

  return (
    messages[code] ||
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) || "",
  );
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const pendingActionRef = useRef(null);
  const lastSyncedUidRef = useRef("");

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    setToken(nextToken || "");
    setUser(nextUser || null);
  }, []);

  const syncWithBackend = useCallback(
    async (fbUser, overrides = {}) => {
      if (!fbUser) {
        throw new Error("Firebase user not found.");
      }

      const idToken = await fbUser.getIdToken();

      const { data } = await apiClient.post("/auth/firebase", {
        idToken,
        name: overrides.name ?? fbUser.displayName ?? "",
        avatarUrl: overrides.avatarUrl ?? fbUser.photoURL ?? "",
      });

      if (!data?.token || !data?.user) {
        throw new Error("Invalid response from authentication server.");
      }

      lastSyncedUidRef.current = fbUser.uid;
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession],
  );

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          // Skip redundant sync if we already synced this uid and have a token
          if (
            lastSyncedUidRef.current === fbUser.uid &&
            localStorage.getItem(TOKEN_KEY)
          ) {
            return;
          }
          await syncWithBackend(fbUser);
        } else {
          lastSyncedUidRef.current = "";
          const savedToken = localStorage.getItem(TOKEN_KEY);

          if (!savedToken) {
            if (active) persistSession("", null);
            return;
          }

          try {
            const { data } = await apiClient.get("/auth/me");
            if (!data?.user) {
              throw new Error("Invalid user session.");
            }
            if (active) persistSession(savedToken, data.user);
          } catch (apiErr) {
            // Only clear token on auth rejection; keep it if backend is temporarily unreachable
            const status = apiErr?.response?.status;
            if (status === 401 || status === 403) {
              if (active) persistSession("", null);
            } else {
              console.warn(
                "Backend unreachable during /auth/me check:",
                apiErr,
              );
              if (active) setUser(null);
            }
          }
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
        if (active) {
          const status = error?.response?.status;
          if (status === 401 || status === 403) {
            persistSession("", null);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [persistSession, syncWithBackend]);

  const openAuthModal = useCallback((onAfterLogin = null) => {
    pendingActionRef.current =
      typeof onAfterLogin === "function" ? onAfterLogin : null;
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    pendingActionRef.current = null;
  }, []);

  const runOrRequireAuth = useCallback(
    (action) => {
      if (user) {
        return typeof action === "function" ? action() : null;
      }
      openAuthModal(action);
      return null;
    },
    [user, openAuthModal],
  );

  const completeLogin = useCallback(
    async (fbUser, overrides = {}) => {
      const authenticatedUser = await syncWithBackend(fbUser, overrides);
      const actionToRun = pendingActionRef.current;

      setAuthModalOpen(false);
      pendingActionRef.current = null;

      if (typeof actionToRun === "function") {
        try {
          await actionToRun(authenticatedUser);
        } catch (error) {
          console.error("Pending action failed:", error);
        }
      }

      return authenticatedUser;
    },
    [syncWithBackend],
  );

  const loginWithGoogle = async () => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return await completeLogin(credential.user);
    } catch (error) {
      console.error("Google login error:", error);
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const loginWithEmail = async (email, password) => {
    try {
      const normalizedEmail = email?.trim();
      if (!normalizedEmail || !password) {
        throw new Error("Please enter your email and password.");
      }
      const credential = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password,
      );
      return await completeLogin(credential.user);
    } catch (error) {
      console.error("Email login error:", error);
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const registerWithEmail = async (name, email, password, avatarUrl = "") => {
    try {
      const normalizedName = name?.trim();
      const normalizedEmail = email?.trim();
      const normalizedAvatar = avatarUrl?.trim() || "";

      if (!normalizedName || !normalizedEmail || !password) {
        throw new Error("Please complete all registration fields.");
      }
      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      const credential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password,
      );

      await updateFirebaseProfile(credential.user, {
        displayName: normalizedName,
        ...(normalizedAvatar ? { photoURL: normalizedAvatar } : {}),
      });

      return await completeLogin(credential.user, {
        name: normalizedName,
        avatarUrl: normalizedAvatar,
      });
    } catch (error) {
      console.error("Registration error:", error);
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const updateUserProfile = async ({ name, avatarUrl } = {}) => {
    try {
      if (!auth.currentUser) {
        throw new Error("Please login to update your profile.");
      }

      await updateFirebaseProfile(auth.currentUser, {
        ...(name !== undefined ? { displayName: name } : {}),
        ...(avatarUrl !== undefined ? { photoURL: avatarUrl } : {}),
      });

      const { data } = await apiClient.patch("/auth/profile", {
        ...(name !== undefined ? { name } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      });

      if (!data?.user) {
        throw new Error("Could not update your profile.");
      }

      setUser(data.user);
      return data.user;
    } catch (error) {
      console.error("Profile update error:", error);
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const deleteUserAccount = async () => {
    try {
      await apiClient.delete("/auth/account");
      lastSyncedUidRef.current = "";
      pendingActionRef.current = null;
      setAuthModalOpen(false);
      persistSession("", null);
      await signOut(auth);
    } catch (error) {
      console.error("Account deletion error:", error);
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      lastSyncedUidRef.current = "";
      pendingActionRef.current = null;
      setAuthModalOpen(false);
      persistSession("", null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        runOrRequireAuth,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        updateUserProfile,
        deleteUserAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
