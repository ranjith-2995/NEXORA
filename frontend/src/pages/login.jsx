
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
  Phone,
  Sparkles,
} from "lucide-react";

import API_BASE_URL from "../config/api";

function Login() {
  const navigate = useNavigate();

  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const endpoint = isSignup
      ? `${API_BASE_URL}/api/auth/register`
      : `${API_BASE_URL}/api/auth/login`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("nexoraToken", data.token);
      localStorage.setItem(
        "nexoraUser",
        JSON.stringify(data.user)
      );

      setMessage(data.message);

      if (data.user?.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      setMessage(error.message);
    }
  };

  const switchMode = () => {
    setIsSignup(!isSignup);
    setMessage("");
    setFormData({
      name: "",
      email: "",
      phone: "",
      password: "",
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <Link to="/" className="auth-logo">
            <span className="auth-logo-icon">
              <Sparkles size={22} />
            </span>
            NEXORA
          </Link>

          <div className="auth-content">
            <p className="auth-eyebrow">
              {isSignup ? "JOIN NEXORA" : "WELCOME BACK"}
            </p>

            <h1>
              {isSignup
                ? "Create your account."
                : "Your home, our priority."}
            </h1>

            <p className="auth-description">
              {isSignup
                ? "Create an account and experience smarter home services."
                : "Sign in to manage your bookings and enjoy effortless home services."}
            </p>

            <div className="auth-benefits">
              <p>✓ Easy service booking</p>
              <p>✓ Manage your appointments</p>
              <p>✓ Trusted home professionals</p>
            </div>
          </div>

          <p className="auth-footer">
            © 2026 NEXORA. All rights reserved.
          </p>
        </div>

        <div className="auth-right">
          <div className="auth-form-wrapper">
            <h2>
              {isSignup ? "Create Account" : "Welcome Back"}
            </h2>

            <p className="auth-subtitle">
              {isSignup
                ? "Fill in your details to get started."
                : "Enter your details to access your account."}
            </p>

            <form onSubmit={handleSubmit}>
              {isSignup && (
                <>
                  <label>Full Name</label>
                  <div className="auth-input-box">
                    <User size={18} />
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <label>Phone Number</label>
                  <div className="auth-input-box">
                    <Phone size={18} />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="10-digit phone number"
                      pattern="[0-9]{10}"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </>
              )}

              <label>Email Address</label>
              <div className="auth-input-box">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <label>Password</label>
              <div className="auth-input-box">
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {!isSignup && (
                <div className="auth-options">
                  <label className="remember-label">
                    <input type="checkbox" />
                    Remember me
                  </label>
                  <span>Forgot password?</span>
                </div>
              )}

              <button type="submit" className="auth-submit">
                {isSignup ? "Create Account" : "Sign In"}
              </button>

              {message && (
                <p className="auth-message" role="status">
                  {message}
                </p>
              )}
            </form>

            <div className="auth-switch">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}

              <button type="button" onClick={switchMode}>
                {isSignup ? "Sign In" : "Create Account"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
