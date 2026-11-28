import React, { createContext, useState, useEffect, useCallback } from "react";

import api, { setAccessToken, refreshAccessToken } from "../services/api";

import {readVerification,saveVerification,clearVerification} from "../hooks/useVerificationStatus";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Email to prefill verification page after registration
  const [pendingEmail, setPendingEmail] = useState(()=>readVerification()?.email||null);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setToken] = useState(null);

  // Store the current access token for Axios interceptor
  const updateToken = useCallback((token) => {
    setAccessToken(token);
    setToken(token);
  }, []);

  // Restore session on app load using refresh token cookie
  const restoreSession = useCallback(async () => {
    try {
      const token = await refreshAccessToken();
      updateToken(token);

      const response = await api.get("/auth/me");
      if (response.data.success) {
        const currentUser = response.data.data;
        setUser({
          ...currentUser,
          // Map backend approvalStatus to UI‑friendly status
          status: currentUser.approvalStatus,
        });
      }
    } catch (error) {
      updateToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [updateToken]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // ---------- Auth actions ----------
  const login = async (email, password) => {
    try {
      const response = await api.post(
        "/auth/login",
        { email, password },
        { skipAuthRefresh: true },
      );

      if (response.data.success) {
        const { token, user: loggedInUser } = response.data;
        clearVerification();
        setPendingEmail(null);
        updateToken(token);
        setUser({
          ...loggedInUser,
          status: "APPROVED",
        });
        return { success: true };
      }

      return {
        success: false,
        message: response.data.message || "Login failed",
      };
    } catch (error) {
      if(error.response?.data?.data?.statusToken){saveVerification(error.response.data.data);setPendingEmail(error.response.data.data.email)}
      return {
        success: false,
        code:error.response?.data?.code,
        message:
          error.response?.data?.message ||
          "Unable to log in. Please try again.",
      };
    }
  };

  const register = async (name, email, password, phone, confirmPassword) => {
    try {
      const response = await api.post(
        "/auth/register",
        { name, email, password, phone, confirmPassword },
        { skipAuthRefresh: true },
      );
      if (response.data.success) {
        // Store email for the verification step
        setPendingEmail(email);
        saveVerification(response.data.data);
        sessionStorage.setItem("verifyCooldown:"+email.toLowerCase(),String(Date.now()+60000));
        return { success: true, message: response.data.message };
      }
      return {
        success: false,
        message: response.data.message || "Registration failed",
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to register. Please try again.",
      };
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout", {}, { skipAuthRefresh: true });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      updateToken(null);
      setUser(null);
      clearVerification();
      setPendingEmail(null);
    }
  };

  const forgotPassword = async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  };

  const resetPassword = async (token, password) => {
    const response = await api.post(
      `/auth/reset-password/${encodeURIComponent(token)}`,
      { password },
    );
    return response.data;
  };

  const verifyOTP = async (email, otp) => {
    const response = await api.post("/auth/verify-otp", { email, otp },{skipAuthRefresh:true});
    if(response.data.success)saveVerification(response.data.data,{broadcast:true});
    return response.data;
  };

  const resendVerification = async (email) => {
    const response = await api.post("/auth/resend-verification", { email });
    return response.data;
  };

  const confirmVerification = async (token) => {
    const response = await api.post(
      `/auth/confirm-verification/${encodeURIComponent(token)}`,{}, {skipAuthRefresh:true}
    );
    if(response.data.success)saveVerification(response.data.data,{broadcast:true});
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        accessToken,
        pendingEmail,
        login,
        register,
        logout,
        restoreSession,
        updateProfileUser: (profile) => setUser(current => current ? {...current, name: profile.name, phone: profile.phone} : current),
        forgotPassword,
        resetPassword,
        verifyOTP,
        resendVerification,
        confirmVerification,
        setPendingEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
