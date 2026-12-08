import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllUsers,
  updateUserRole,
  type AdminUser,
  type UserRole,
} from "../services/admin.service";

function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const handleLogout = () => {
    localStorage.removeItem("dispatchops_token");
    localStorage.removeItem("dispatchops_user");
    navigate("/login", { replace: true });
  };

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllUsers();

      if (!response.success) {
        throw new Error(response.message || "Failed to load users");
      }

      setUsers(response.users);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (
    userId: string,
    newRole: UserRole
  ) => {
    try {
      setUpdatingUserId(userId);
      setError("");

      const response = await updateUserRole(userId, newRole);

      if (!response.success) {
        throw new Error(response.message || "Failed to update user role");
      }

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? { ...user, ...response.user } : user
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update user role"
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const adminCount = users.filter(
    (user) => user.role === "ADMIN"
  ).length;

  const dispatcherCount = users.filter(
    (user) => user.role === "DISPATCHER"
  ).length;

  const driverCount = users.filter(
    (user) => user.role === "DRIVER"
  ).length;

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "22px",
    flex: "1",
    minWidth: "160px",
  };

  const headingStyle = {
    color: "#111827",
    margin: 0,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        padding: "32px",
        fontFamily: "Arial, sans-serif",
        color: "#111827",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1 style={headingStyle}>Admin Dashboard</h1>
          <p style={{ color: "#6b7280", marginTop: "8px" }}>
            Manage users and monitor your DispatchOps platform.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            onClick={() => void loadUsers()}
            disabled={loading}
            style={{
              background: "#111827",
              color: "#ffffff",
              border: "none",
              padding: "11px 20px",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >

          <button
  onClick={() => navigate("/deliveries")}
  style={{
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "8px",
    cursor: "pointer",
  }}
>
  Manage Deliveries
</button>

<button
  onClick={() => navigate("/dispatcher")}
  style={{
    background: "#0891b2",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "8px",
    cursor: "pointer",
  }}
>
  Dispatcher Dashboard
</button>

<button
  onClick={() => navigate("/drivers")}
  style={{
    background: "#7c3aed",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "8px",
    cursor: "pointer",
  }}
>
  Manage Drivers
</button>

            {loading ? "Loading..." : "Refresh Users"}
          </button>

          <button
            onClick={handleLogout}
            style={{
              background: "#dc2626",
              color: "#ffffff",
              border: "none",
              padding: "11px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            padding: "14px",
            borderRadius: "8px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      <section
        style={{
          display: "flex",
          gap: "18px",
          flexWrap: "wrap",
          marginBottom: "32px",
        }}
      >
        <div style={cardStyle}>
          <p style={{ color: "#6b7280", margin: "0 0 10px" }}>
            Total Users
          </p>
          <h2 style={{ ...headingStyle, fontSize: "30px" }}>
            {loading ? "—" : users.length}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={{ color: "#6b7280", margin: "0 0 10px" }}>
            Administrators
          </p>
          <h2 style={{ ...headingStyle, fontSize: "30px" }}>
            {loading ? "—" : adminCount}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={{ color: "#6b7280", margin: "0 0 10px" }}>
            Dispatchers
          </p>
          <h2 style={{ ...headingStyle, fontSize: "30px" }}>
            {loading ? "—" : dispatcherCount}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={{ color: "#6b7280", margin: "0 0 10px" }}>
            Drivers
          </p>
          <h2 style={{ ...headingStyle, fontSize: "30px" }}>
            {loading ? "—" : driverCount}
          </h2>
        </div>
      </section>

      <section
        style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "24px",
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: "20px" }}>
          User Management
        </h2>

        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
                minWidth: "650px",
              }}
            >
              <thead>
                <tr style={{ background: "#f9fafb" }}>
                  {["Name", "Email", "Role", "Joined", "Manage Role"].map(
                    (heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e5e7eb",
                          color: "#4b5563",
                          fontSize: "13px",
                        }}
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td
                      style={{
                        padding: "14px",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      {user.name}
                    </td>

                    <td
                      style={{
                        padding: "14px",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      {user.email}
                    </td>

                    <td
                      style={{
                        padding: "14px",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      <strong>{user.role}</strong>
                    </td>

                    <td
                      style={{
                        padding: "14px",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    <td
                      style={{
                        padding: "14px",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      <select
                        value={user.role}
                        disabled={updatingUserId === user.id}
                        onChange={(event) =>
                          void handleRoleChange(
                            user.id,
                            event.target.value as UserRole
                          )
                        }
                        style={{
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "6px",
                          background: "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <option value="ADMIN">Admin</option>
                        <option value="DISPATCHER">Dispatcher</option>
                        <option value="DRIVER">Driver</option>
                      </select>

                      {updatingUserId === user.id && (
                        <span style={{ marginLeft: "8px", fontSize: "12px" }}>
                          Updating...
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;