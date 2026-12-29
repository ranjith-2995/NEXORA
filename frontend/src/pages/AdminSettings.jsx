import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import "./AdminSettings.css";

function AdminSettings() {
  const navigate = useNavigate();
const [passwordData, setPasswordData] = useState({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const [passwordMessage, setPasswordMessage] = useState("");
const [passwordSaving, setPasswordSaving] = useState(false);

const handlePasswordChange = async (e) => {
  e.preventDefault();

  if (
    passwordData.newPassword !==
    passwordData.confirmPassword
  ) {
    setPasswordMessage("New passwords do not match");
    return;
  }

  setPasswordMessage("");
  setPasswordSaving(true);

  try {
    const response = await apiRequest("/api/auth/change-password", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Password change failed");
    }

    localStorage.setItem("nexoraToken", data.token);
    setPasswordMessage(
      `${data.message} Other active sessions have been signed out.`
    );

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  } catch (error) {
    setPasswordMessage(error.message);
  } finally {
    setPasswordSaving(false);
  }
};
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("nexoraToken");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiRequest("/api/auth/me");

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        setProfile({
          name: data.user.name,
          email: data.user.email,
          phone: data.user.phone || "",
          role: data.user.role,
        });
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const response = await apiRequest("/api/auth/update-profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      const savedUser = JSON.parse(
        localStorage.getItem("nexoraUser") || "{}"
      );

      localStorage.setItem(
        "nexoraUser",
        JSON.stringify({
          ...savedUser,
          name: data.user.name,
          phone: data.user.phone,
        })
      );

      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("nexoraToken");
    localStorage.removeItem("nexoraUser");
    navigate("/login");
  };

  if (loading) return <p>Loading settings...</p>;

  return (
    <div className="admin-settings">
      <div className="settings-header">
        <h1>Admin Settings</h1>
        <p>Manage your administrator account.</p>
      </div>

      <form className="settings-card" onSubmit={handleUpdate}>
        <h2>Profile Information</h2>

        <label>Full Name</label>
        <input
          name="name"
          value={profile.name}
          onChange={handleChange}
          required
        />

        <label>Email Address</label>
        <input value={profile.email} disabled />

        <label>Phone Number</label>
        <input
          name="phone"
          value={profile.phone}
          onChange={handleChange}
        />

        <label>Account Role</label>
        <input value={profile.role} disabled />

        <button type="submit">Save Changes</button>

        {message && <p className="settings-message">{message}</p>}
      </form>

      <form className="settings-card" onSubmit={handlePasswordChange}>
        <h2>Change Password 🔐</h2>

        <label htmlFor="current-password">Current Password</label>
        <input
          id="current-password"
          type="password"
          autoComplete="current-password"
          value={passwordData.currentPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              currentPassword: e.target.value,
            })
          }
          required
        />

        <label htmlFor="new-password">New Password</label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={passwordData.newPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              newPassword: e.target.value,
            })
          }
          minLength={8}
          required
        />

        <label htmlFor="confirm-password">Confirm New Password</label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={passwordData.confirmPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              confirmPassword: e.target.value,
            })
          }
          minLength={8}
          required
        />

        <button type="submit" disabled={passwordSaving}>
          {passwordSaving ? "Updating..." : "Update Password"}
        </button>

        {passwordMessage && (
          <p className="settings-message" role="status">
            {passwordMessage}
          </p>
        )}
      </form>

      <div className="settings-card danger-card">
        <h2>Account Actions</h2>
        <p>Sign out from your administrator account.</p>
        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default AdminSettings;
