
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  BriefcaseBusiness,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import API_BASE_URL from "../config/api";
import "./ProviderLogin.css";

function ProviderLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/providers/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      if (!data.token || !data.provider) {
        throw new Error("Invalid login response from server");
      }

      localStorage.setItem("providerToken", data.token);
      localStorage.setItem(
        "providerUser",
        JSON.stringify(data.provider)
      );

      navigate("/provider/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="provider-login-page">
      <div className="provider-login-left">
        <div className="provider-login-brand">
          <div className="provider-login-logo">
            <BriefcaseBusiness size={25} />
          </div>
          <span>NEXORA</span>
        </div>

        <div className="provider-login-content">
          <span className="provider-login-tag">
            PROVIDER PORTAL
          </span>

          <h1>
            Deliver great service.
            <br />
            <span>Make every job count.</span>
          </h1>

          <p>
            Manage your assigned bookings, track your work
            and stay connected with your customers.
          </p>

          <div className="provider-login-feature">
            <ShieldCheck size={21} />
            <span>Secure provider access</span>
          </div>
        </div>

        <div className="provider-login-footer">
          © 2026 NEXORA. All rights reserved.
        </div>
      </div>

      <div className="provider-login-right">
        <div className="provider-login-card">
          <div className="provider-login-mobile-logo">
            <BriefcaseBusiness size={27} />
          </div>

          <span className="provider-login-welcome">
            WELCOME BACK
          </span>

          <h2>Provider Login</h2>

          <p className="provider-login-description">
            Sign in to access your provider dashboard.
          </p>

          {error && (
            <div className="provider-login-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="provider-email">
              Email Address
            </label>

            <div className="provider-login-input">
              <Mail size={19} />

              <input
                id="provider-email"
                type="email"
                name="email"
                placeholder="Enter your registered email"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="username"
              />
            </div>

            <label htmlFor="provider-password">
              Password
            </label>

            <div className="provider-login-input">
              <LockKeyhole size={19} />

              <input
                id="provider-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />

              <button
                type="button"
                className="provider-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <button
              type="submit"
              className="provider-login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="provider-login-bottom">
            <p>
              Customer?
              <Link to="/login"> Customer Login</Link>
            </p>

            <span>
              Contact your administrator if you need login assistance.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProviderLogin;
