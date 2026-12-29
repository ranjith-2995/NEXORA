
import { useEffect, useState } from "react";
import { Search, Users, RefreshCw, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "./Customers.css";

function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/customers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch customers");
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search customers
  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email} ${customer.phone || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="customers-page">
      <header className="customers-header">
        <div>
          <button
            className="back-dashboard"
            onClick={() => navigate("/admin")}
          >
            <ArrowLeft size={17} /> Dashboard
          </button>

          <h1>Customers</h1>
          <p>Manage your registered NEXORA customers.</p>
        </div>

        <button
          className="customer-refresh"
          onClick={fetchCustomers}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </header>

      <section className="customer-overview">
        <div className="customer-overview-icon">
          <Users size={25} />
        </div>

        <div>
          <p>Total Customers</p>
          <h2>{customers.length}</h2>
        </div>
      </section>

      <section className="customers-table-card">
        <div className="customers-table-heading">
          <div>
            <h2>Customer Directory</h2>
            <p>View and search registered customers.</p>
          </div>

          <div className="customer-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="customer-error">{error}</div>}

        {loading ? (
          <p className="customer-message">Loading customers...</p>
        ) : (
          !error && (
            <div className="customers-table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Joined Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map((customer) => (
                      <tr key={customer._id}>
                        <td>
                          <div className="customer-name-cell">
                            <div className="customer-avatar">
                              {customer.name?.charAt(0).toUpperCase()}
                            </div>

                            <strong>{customer.name}</strong>
                          </div>
                        </td>

                        <td>{customer.email}</td>

                        <td>{customer.phone || "Not provided"}</td>

                        <td>
                          {new Date(customer.createdAt).toLocaleDateString(
                            "en-IN"
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="customer-empty">
                        No customers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )
        )}
      </section>
    </div>
  );
}

export default Customers;
