
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Users,
  UserCheck,
  UserX,
  Edit,
  Power,
  X,
  RefreshCw,
  BriefcaseBusiness
} from "lucide-react";
import "./ProviderManagement.css";
import API_BASE_URL from "../config/api";

const API_URL = `${API_BASE_URL}/api/providers`;

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  experience: "",
  specialization: "",
  description: "",
  address: "",
};

function ProviderManagement() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("nexoraToken");

  const fetchProviders = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) params.append("search", search.trim());
      if (statusFilter) params.append("status", statusFilter);
      if (specializationFilter) {
        params.append("specialization", specializationFilter);
      }

      const response = await fetch(
        `${API_URL}?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch providers");
      }

      setProviders(data.providers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [search, statusFilter, specializationFilter]);

  const stats = useMemo(() => ({
    total: providers.length,
    active: providers.filter((p) => p.status === "Active").length,
    inactive: providers.filter((p) => p.status === "Inactive").length,
  }), [providers]);

  const specializations = useMemo(() => {
    return [...new Set(
      providers.flatMap((provider) => provider.specialization || [])
    )];
  }, [providers]);

  const openAddModal = () => {
    setEditingProvider(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (provider) => {
    setEditingProvider(provider);

    setForm({
      name: provider.name || "",
      email: provider.email || "",
      phone: provider.phone || "",
      experience: provider.experience ?? "",
      specialization: (provider.specialization || []).join(", "),
      description: provider.description || "",
      address: provider.address || "",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingProvider(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const specialization = form.specialization
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        ...form,
        experience: Number(form.experience),
        specialization,
      };

      const isEditing = Boolean(editingProvider);

      const url = isEditing
        ? `${API_URL}/${editingProvider.providerId}`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save provider");
      }

      setSuccess(
        isEditing
          ? "Provider updated successfully!"
          : "Provider added successfully!"
      );

      setShowModal(false);
      setForm(emptyForm);
      setEditingProvider(null);

      await fetchProviders();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (provider) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${
        provider.status === "Active" ? "deactivate" : "activate"
      } ${provider.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${provider.providerId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update provider status");
      }

      setSuccess(data.message);
      await fetchProviders();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="provider-page">

      <div className="provider-page-header">
        <div>
          <span className="provider-eyebrow">
            NEXORA ADMINISTRATION
          </span>
          <h1>Provider Management</h1>
          <p>Manage your service professionals and their availability.</p>
        </div>

        <div className="provider-header-actions">
          <button
            className="provider-refresh-btn"
            onClick={fetchProviders}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="provider-add-btn"
            onClick={openAddModal}
          >
            <Plus size={18} />
            Add Provider
          </button>
        </div>
      </div>

      {error && (
        <div className="provider-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="provider-alert success">
          {success}
        </div>
      )}

      <section className="provider-stats-grid">

        <div className="provider-stat-card">
          <div className="provider-stat-icon purple">
            <Users size={23} />
          </div>
          <div>
            <p>Total Providers</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="provider-stat-card">
          <div className="provider-stat-icon green">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Active Providers</p>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="provider-stat-card">
          <div className="provider-stat-icon red">
            <UserX size={23} />
          </div>
          <div>
            <p>Inactive Providers</p>
            <h2>{stats.inactive}</h2>
          </div>
        </div>

      </section>

      <section className="provider-content-card">

        <div className="provider-section-heading">
          <div>
            <h2>Service Providers</h2>
            <p>View and manage all registered professionals.</p>
          </div>

          <BriefcaseBusiness size={25} />
        </div>

        <div className="provider-filters">

          <div className="provider-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search name, email or provider ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={specializationFilter}
            onChange={(event) =>
              setSpecializationFilter(event.target.value)
            }
          >
            <option value="">All Specializations</option>
            {specializations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        <div className="provider-table-wrapper">
          <table className="provider-table">

            <thead>
              <tr>
                <th>Provider</th>
                <th>Provider ID</th>
                <th>Specialization</th>
                <th>Experience</th>
                <th>Availability</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="provider-empty">
                    Loading providers...
                  </td>
                </tr>
              ) : providers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="provider-empty">
                    No providers found. Add your first provider!
                  </td>
                </tr>
              ) : (
                providers.map((provider) => (
                  <tr key={provider.providerId}>

                    <td>
                      <div className="provider-person">
                        <div className="provider-avatar">
                          {provider.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{provider.name}</strong>
                          <small>{provider.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>{provider.providerId}</td>

                    <td>
                      <div className="provider-specializations">
                        {(provider.specialization || []).map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </div>
                    </td>

                    <td>{provider.experience} years</td>

                    <td>
                      <span className="provider-availability">
                        {provider.availability}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`provider-status ${
                          provider.status === "Active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {provider.status}
                      </span>
                    </td>

                    <td>
                      <div className="provider-actions">

                        <button
                          className="provider-edit-btn"
                          title="Edit Provider"
                          onClick={() => openEditModal(provider)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          className="provider-toggle-btn"
                          title={
                            provider.status === "Active"
                              ? "Deactivate Provider"
                              : "Activate Provider"
                          }
                          onClick={() => handleToggleStatus(provider)}
                        >
                          <Power size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

      </section>

      {showModal && (
        <div
          className="provider-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="provider-modal">

            <div className="provider-modal-header">
              <div>
                <h2>
                  {editingProvider ? "Edit Provider" : "Add New Provider"}
                </h2>
                <p>
                  Enter the professional's information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="provider-form-grid">

                <div className="provider-form-group">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="provider-form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="provider@example.com"
                    required
                  />
                </div>

                <div className="provider-form-group">
                  <label>Phone Number *</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="provider-form-group">
                  <label>Experience (Years) *</label>
                  <input
                    type="number"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    min="0"
                    placeholder="e.g. 5"
                    required
                  />
                </div>

                <div className="provider-form-group full">
                  <label>Specializations *</label>
                  <input
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    placeholder="Plumbing, Pipe Repair, Maintenance"
                    required
                  />
                  <small>Separate multiple specializations with commas.</small>
                </div>

                <div className="provider-form-group full">
                  <label>Address *</label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter provider address"
                    required
                  />
                </div>

                <div className="provider-form-group full">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe provider experience and services..."
                    rows="3"
                  />
                </div>

              </div>

              <div className="provider-modal-actions">

                <button
                  type="button"
                  className="provider-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="provider-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProvider
                      ? "Update Provider"
                      : "Add Provider"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default ProviderManagement;
