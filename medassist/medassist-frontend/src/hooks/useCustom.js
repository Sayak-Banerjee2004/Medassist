/**
 * useAuth Hook - Handle authentication state and logic
 * Manages user authentication, tokens, and role-based access
 */

import { useState, useCallback, useEffect } from "react";
import { STORAGE_KEYS } from "../constants/appConstants";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from storage
  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.authToken);
    const role = localStorage.getItem(STORAGE_KEYS.userRole);
    
    if (token && role) {
      setUser({ token, role });
    }
    setIsLoading(false);
  }, []);

  // Login function
  const login = useCallback((email, password) => {
    setIsLoading(true);
    setError(null);
    
    return new Promise((resolve, reject) => {
      // Call API to login
      fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.token) {
            localStorage.setItem(STORAGE_KEYS.authToken, data.token);
            localStorage.setItem(STORAGE_KEYS.userRole, data.role);
            setUser({ token: data.token, role: data.role });
            resolve(data);
          } else {
            throw new Error("No token received");
          }
        })
        .catch((err) => {
          setError(err.message);
          reject(err);
        })
        .finally(() => setIsLoading(false));
    });
  }, []);

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.authToken);
    localStorage.removeItem(STORAGE_KEYS.userRole);
    setUser(null);
  }, []);

  // Check if user is authenticated
  const isAuthenticated = Boolean(user);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout
  };
}

/**
 * useChat Hook - Manage chat state and messages
 * Centralized chat state management for chatbot components
 */
export function useChat(initialMessages = []) {
  const [messages, setMessages] = useState(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const addMessage = useCallback((message) => {
    setMessages((prev) => [...prev, {
      ...message,
      id: prev.length + 1,
      timestamp: new Date()
    }]);
  }, []);

  const addBotMessage = useCallback((text) => {
    addMessage({ text, sender: "bot" });
  }, [addMessage]);

  const addUserMessage = useCallback((text) => {
    addMessage({ text, sender: "user" });
  }, [addMessage]);

  const clearMessages = useCallback(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  return {
    messages,
    isLoading,
    error,
    addMessage,
    addBotMessage,
    addUserMessage,
    clearMessages,
    setLoading: setIsLoading,
    setError
  };
}

/**
 * useFormData Hook - Manage form state
 * Useful for handling patient data forms and input validation
 */
export function useFormData(initialData = {}) {
  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState({});

  const updateField = useCallback((field, value) => {
    setData((prev) => ({
      ...prev,
      [field]: value
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null
      }));
    }
  }, [errors]);

  const updateMultiple = useCallback((updates) => {
    setData((prev) => ({
      ...prev,
      ...updates
    }));
  }, []);

  const setFieldError = useCallback((field, error) => {
    setErrors((prev) => ({
      ...prev,
      [field]: error
    }));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const reset = useCallback(() => {
    setData(initialData);
    setErrors({});
  }, [initialData]);

  return {
    data,
    errors,
    updateField,
    updateMultiple,
    setFieldError,
    clearErrors,
    reset
  };
}
