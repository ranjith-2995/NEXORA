
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import API_BASE_URL from "../config/api";

function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("nexoraToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setUser(data.user);
      } catch (error) {
        localStorage.removeItem("nexoraToken");
        localStorage.removeItem("nexoraUser");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("nexoraToken");
    localStorage.removeItem("nexoraUser");
    navigate("/login");
  };

  if (loading) return <p>Loading profile...</p>;

  if (!user) {
    return (
      <button onClick={() => navigate("/login")}>
        Login
      </button>
    );
  }

  return (
    <div className="user-profile">
      <Link to="/profile" className="user-profile-info">
        <User size={19} />
        <span>{user.name}</span>
      </Link>

      <button onClick={handleLogout} className="logout-btn">
        <LogOut size={17} />
        Logout
      </button>
    </div>
  );
}

export default UserProfile;
