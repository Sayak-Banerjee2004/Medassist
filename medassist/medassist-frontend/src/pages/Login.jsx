import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); // Default to user
  const [error, setError] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailFormatError, setEmailFormatError] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [pendingLoginRole, setPendingLoginRole] = useState("user");
  const [pendingLoginEmail, setPendingLoginEmail] = useState("");
  const captchaWidgetIdRef = useRef(null);
  const navigate = useNavigate();

  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

  useEffect(() => {
    // Load reCAPTCHA script
    if (!window.grecaptcha) {
      const script = document.createElement("script");
      script.src = `https://www.google.com/recaptcha/api.js`;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);

      return () => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      };
    }
  }, []);

  // Render CAPTCHA when switching to register or when isRegister changes
  useEffect(() => {
    if (isRegister && window.grecaptcha && document.getElementById("recaptcha-container")) {
      // Clear previous widget
      const container = document.getElementById("recaptcha-container");
      if (container.children.length === 0) {
        try {
          const widgetId = window.grecaptcha.render("recaptcha-container", {
            sitekey: recaptchaSiteKey,
            callback: (token) => {
              setCaptchaToken(token);
              setError("");
            },
            "expired-callback": () => {
              setCaptchaToken("");
            },
          });
          captchaWidgetIdRef.current = widgetId;
        } catch (error) {
          console.error("Error rendering CAPTCHA:", error);
        }
      }
    } else if (!isRegister) {
      // Reset CAPTCHA when leaving register mode
      if (window.grecaptcha && captchaWidgetIdRef.current !== null) {
        try {
          window.grecaptcha.reset(captchaWidgetIdRef.current);
        } catch (e) {
          // ignore reset errors
        }
      }
      setCaptchaToken("");
      captchaWidgetIdRef.current = null;
    }
  }, [isRegister, recaptchaSiteKey]);


  const checkEmailExists = async (emailToCheck) => {
    if (!emailToCheck) return;

    try {
      const response = await fetch("http://localhost:5000/api/auth/check-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: emailToCheck, role }),
      });

      const data = await response.json();

      if (data.exists) {
        setEmailError("This email is already registered");
      } else {
        setEmailError("");
      }
    } catch (err) {
      console.error("Error checking email:", err);
    }
  };

  const handleEmailBlur = () => {
    if (isRegister && email) {
      if (!isValidEmail(email)) {
        setEmailFormatError("Please enter a valid email address");
        return;
      }
      setEmailFormatError("");
      checkEmailExists(email);
    }
  };

  const isValidEmail = (value) => {
    if (typeof value !== "string") return false;
    const normalized = value.trim();
    if (normalized.length > 254) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(normalized);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        return;
      }

      if (data.requiresOtp) {
        setOtpSent(true);
        setPendingLoginEmail(email);
        setPendingLoginRole(role);
        setError(data.message || "OTP sent to your email.");
        return;
      }

      // Store token and user role
      localStorage.setItem("token", data.token);
      localStorage.setItem("userRole", data.role || 'user');
      if (data.doctorId) {
        localStorage.setItem("doctorId", data.doctorId);
      }

      if (data.role === 'doctor') {
        navigate("/doctor-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError("Server error. Try again.");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: pendingLoginEmail, role: pendingLoginRole, otp }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Invalid OTP");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("userRole", data.role || 'user');
      if (data.doctorId) {
        localStorage.setItem("doctorId", data.doctorId);
      }

      if (data.role === 'doctor') {
        navigate("/doctor-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError("Server error. Try again.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setEmailFormatError("Please enter a valid email address");
      return;
    }
    setEmailFormatError("");

    let currentToken = captchaToken;
    if (!currentToken && window.grecaptcha && captchaWidgetIdRef.current !== null) {
      currentToken = window.grecaptcha.getResponse(captchaWidgetIdRef.current);
      if (currentToken) {
        setCaptchaToken(currentToken);
      }
    }

    if (!currentToken) {
      setError("Please complete the CAPTCHA");
      return;
    }

    if (role === "doctor") {
      // Register as doctor
      try {
        const response = await fetch("http://localhost:5000/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ 
            email, 
            password, 
            firstName, 
            lastName,
            captchaResponse: currentToken 
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.message);
          return;
        }

        setError("Doctor registered successfully! Please login.");
        setIsRegister(false);
        // Reset CAPTCHA
        if (window.grecaptcha && captchaWidgetIdRef.current !== null) {
          window.grecaptcha.reset(captchaWidgetIdRef.current);
        }
        setCaptchaToken("");
      } catch (err) {
        setError("Server error. Try again.");
      }
    } else {
      // Register as user
      try {
        const response = await fetch("http://localhost:5000/api/auth/register-user", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ 
            email, 
            password, 
            firstName, 
            lastName,
            captchaResponse: currentToken 
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.message);
          return;
        }

        setError("User registered successfully! Please login.");
        setIsRegister(false);
        // Reset CAPTCHA
        if (window.grecaptcha && captchaWidgetIdRef.current !== null) {
          window.grecaptcha.reset(captchaWidgetIdRef.current);
        }
        setCaptchaToken("");
      } catch (err) {
        setError("Server error. Try again.");
      }
    }
  };

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    setError("");
    setOtp("");
    setOtpSent(false);
    setPendingLoginEmail("");
    setPendingLoginRole("user");
  };

  return (
    <div className="login-wrapper">

      <div className="login-left">
        <h1>MedAssist</h1>
        <p>
          Secure Doctor Portal for Emergency Case Management
        </p>
      </div>

      <div className="login-right">
        <form className="login-form" onSubmit={isRegister ? handleRegister : otpSent ? handleVerifyOtp : handleLogin}>
          <h2>{isRegister ? "Register for MedAssist" : otpSent ? "Enter OTP" : "MedAssist Login"}</h2>

          {/* Role Selection */}
          <div className="role-selection">
            <label htmlFor="role">{isRegister ? "Register as:" : "Login as:"}</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="role-select"
              disabled={otpSent && !isRegister}
            >
              <option value="user">User</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>

          {error && <div className="error">{error}</div>}

          {isRegister && (
            <>
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </>
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => {
              const next = e.target.value;
              setEmail(next);
              if (isRegister) {
                if (!next) {
                  setEmailFormatError("");
                } else if (!isValidEmail(next)) {
                  setEmailFormatError("Please enter a valid email address");
                } else {
                  setEmailFormatError("");
                }
              }
            }}
            onBlur={handleEmailBlur}
            required
            readOnly={otpSent && !isRegister}
          />
          {emailFormatError && <div className="email-error">{emailFormatError}</div>}
          {emailError && <div className="email-error">{emailError}</div>}

          {!otpSent && (
            <input
              type="password"
              placeholder={isRegister ? "Choose a password" : "Password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          )}

          {otpSent && !isRegister && (
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              maxLength={6}
            />
          )}

          {isRegister && (
            <>
              <div id="recaptcha-container" className="g-recaptcha"></div>
              {!captchaToken && <div className="email-error">Please complete the CAPTCHA before registering.</div>}
            </>
          )}

          <button type="submit">
            {isRegister ? "Register" : otpSent ? "Verify OTP" : "Login"}
          </button>

          <div className="toggle-form">
            <button type="button" onClick={handleToggleMode}>
              {isRegister ? "Already have an account? Login" : "Don't have an account? Register"}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}



