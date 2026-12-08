import { useEffect, useState, type FormEvent } from "react";
import {
  getAllDrivers,
  createDriver,
  type Driver,
} from "../services/driver.service";
import { getAllUsers } from "../services/admin.service";
import "./Drivers.css";

function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [eligibleUsers, setEligibleUsers] = useState<
    { id: string; name: string; email: string }[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    userId: "",
    phone: "",
    licenseNumber: "",
    vehicleType: "",
    vehicleNumber: "",
  });

  const user = JSON.parse(
    localStorage.getItem("dispatchops_user") || "{}"
  );

  const role = user.role;

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllDrivers();

      if (response.success) {
        setDrivers(response.drivers);
      } else {
        setError("Unable to retrieve drivers.");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to load drivers."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchEligibleUsers = async () => {
    try {
      const response = await getAllUsers();

      const existingDriverIds = drivers.map(
        (driver) => driver.userId
      );

      const availableUsers = response.users
        .filter(
          (item) =>
            item.role === "DRIVER" &&
            !existingDriverIds.includes(item.id)
        )
        .map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
        }));

      setEligibleUsers(availableUsers);
    } catch (err) {
      console.error("Failed to fetch driver accounts:", err);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  useEffect(() => {
    fetchEligibleUsers();
  }, [drivers]);

  const handleCreateDriver = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await createDriver({
        userId: formData.userId,
        phone: formData.phone.trim(),
        licenseNumber: formData.licenseNumber.trim(),
        vehicleType: formData.vehicleType.trim(),
        vehicleNumber: formData.vehicleNumber.trim(),
      });

      if (response.success) {
        setSuccess("Driver profile created successfully!");

        setFormData({
          userId: "",
          phone: "",
          licenseNumber: "",
          vehicleType: "",
          vehicleNumber: "",
        });

        setShowForm(false);

        await fetchDrivers();
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to create driver profile."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeDrivers = drivers.filter(
    (driver) => driver.user.isActive
  ).length;

  const availableDrivers = drivers.filter(
    (driver) =>
      driver.user.isActive && driver.user.isAvailable
  ).length;

  const inactiveDrivers = drivers.filter(
    (driver) => !driver.user.isActive
  ).length;

  return (
    <div className="drivers-page">
      <header className="drivers-header">
        <div>
          <h1>Driver Management</h1>
          <p>Manage drivers and monitor their availability.</p>
        </div>

        <div className="drivers-header-actions">
          <button onClick={fetchDrivers}>
            Refresh Drivers
          </button>

          {(role === "ADMIN" || role === "DISPATCHER") && (
            <button
              className="add-driver-button"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? "Close Form" : "+ Add Driver"}
            </button>
          )}
        </div>
      </header>

      {error && <p className="drivers-error">{error}</p>}
      {success && <p className="drivers-success">{success}</p>}

      {showForm && (
        <section className="driver-form-section">
          <h2>Create Driver Profile</h2>

          <form onSubmit={handleCreateDriver}>
            <label>Driver Account</label>

            <select
              value={formData.userId}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  userId: event.target.value,
                })
              }
              required
            >
              <option value="">Select a driver account</option>

              {eligibleUsers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {item.email}
                </option>
              ))}
            </select>

            {eligibleUsers.length === 0 && (
              <p>No eligible DRIVER accounts available.</p>
            )}

            <label>Phone Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  phone: event.target.value,
                })
              }
              required
              placeholder="Enter phone number"
            />

            <label>Licence Number</label>
            <input
              type="text"
              value={formData.licenseNumber}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  licenseNumber: event.target.value,
                })
              }
              required
              placeholder="Enter licence number"
            />

            <label>Vehicle Type</label>
            <input
              type="text"
              value={formData.vehicleType}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  vehicleType: event.target.value,
                })
              }
              placeholder="Example: Bike, Van, Truck"
            />

            <label>Vehicle Number</label>
            <input
              type="text"
              value={formData.vehicleNumber}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  vehicleNumber: event.target.value,
                })
              }
              placeholder="Enter vehicle registration"
            />

            <button
              type="submit"
              disabled={
                submitting || eligibleUsers.length === 0
              }
            >
              {submitting ? "Creating..." : "Create Driver"}
            </button>
          </form>
        </section>
      )}

      <section className="driver-stats">
        <div className="driver-stat-card">
          <h3>Total Drivers</h3>
          <p>{drivers.length}</p>
        </div>

        <div className="driver-stat-card">
          <h3>Active Drivers</h3>
          <p>{activeDrivers}</p>
        </div>

        <div className="driver-stat-card">
          <h3>Available Drivers</h3>
          <p>{availableDrivers}</p>
        </div>

        <div className="driver-stat-card">
          <h3>Inactive Drivers</h3>
          <p>{inactiveDrivers}</p>
        </div>
      </section>

      <section className="drivers-table-section">
        <h2>All Drivers</h2>

        {loading && <p>Loading drivers...</p>}

        {!loading && !error && drivers.length === 0 && (
          <p>No driver profiles found.</p>
        )}

        {!loading && drivers.length > 0 && (
          <div className="drivers-table-wrapper">
            <table className="drivers-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Licence Number</th>
                  <th>Vehicle</th>
                  <th>Availability</th>
                  <th>Account Status</th>
                </tr>
              </thead>

              <tbody>
                {drivers.map((driver) => (
                  <tr key={driver.id}>
                    <td>{driver.user.name}</td>
                    <td>{driver.user.email}</td>
                    <td>{driver.phone}</td>
                    <td>{driver.licenseNumber}</td>
                    <td>
                      {driver.vehicleType || "—"}
                      {driver.vehicleNumber
                        ? ` (${driver.vehicleNumber})`
                        : ""}
                    </td>
                    <td>
                      {driver.user.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </td>
                    <td>
                      {driver.user.isActive
                        ? "Active"
                        : "Inactive"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="drivers-role">
        Signed in as: {role}
      </p>
    </div>
  );
}

export default Drivers;