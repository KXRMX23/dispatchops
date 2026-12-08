import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getPendingDeliveries,
  getActiveDispatches,
  assignDelivery,
  reassignDelivery,
  type PendingDelivery,
  type ActiveDispatch,
} from "../services/dispatch.service";

import {
  getAllDrivers,
  type Driver,
} from "../services/driver.service";

function DispatcherDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("dispatchops_user") || "{}"
  );

  const [pendingDeliveries, setPendingDeliveries] = useState<
    PendingDelivery[]
  >([]);

  const [activeDispatches, setActiveDispatches] = useState<
    ActiveDispatch[]
  >([]);

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<
    Record<string, string>
  >({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [assigningDeliveryId, setAssigningDeliveryId] =
    useState<string | null>(null);

  const [selectedReassignmentDrivers, setSelectedReassignmentDrivers] =
  useState<Record<string, string>>({});

  const [reassigningDeliveryId, setReassigningDeliveryId] =
  useState<string | null>(null);  

  const availableDrivers = drivers.filter(
    (driver) =>
      driver.user.isActive && driver.user.isAvailable
  );

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [pendingResponse, dispatchResponse, driverResponse] =
        await Promise.all([
          getPendingDeliveries(),
          getActiveDispatches(),
          getAllDrivers(),
        ]);

      setPendingDeliveries(pendingResponse.deliveries ?? []);
      setActiveDispatches(dispatchResponse.deliveries ?? []);
      setDrivers(driverResponse.drivers ?? []);
    } catch (err) {
      console.error("Failed to load dispatcher dashboard:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleDriverSelection = (
    deliveryId: string,
    driverUserId: string
  ) => {
    setSelectedDrivers((current) => ({
      ...current,
      [deliveryId]: driverUserId,
    }));
  };

  const handleAssignDelivery = async (deliveryId: string) => {
    const driverUserId = selectedDrivers[deliveryId];

    if (!driverUserId) {
      setError("Please select a driver first.");
      return;
    }

    try {
      setAssigningDeliveryId(deliveryId);
      setError("");
      setSuccess("");

      const response = await assignDelivery(
        deliveryId,
        driverUserId
      );

      if (!response.success) {
        throw new Error(response.message);
      }

      setSuccess("Delivery assigned successfully!");

      setSelectedDrivers((current) => {
        const updated = { ...current };
        delete updated[deliveryId];
        return updated;
      });

      await fetchDashboardData();
    } catch (err) {
      console.error("Failed to assign delivery:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to assign delivery. Please try again."
      );
    } finally {
      setAssigningDeliveryId(null);
    }
  };

    const handleReassignDelivery = async (deliveryId: string) => {
  const newDriverUserId = selectedReassignmentDrivers[deliveryId];

  if (!newDriverUserId) {
    setError("Please select a new driver first.");
    return;
  }

  try {
    setReassigningDeliveryId(deliveryId);
    setError("");
    setSuccess("");

    const response = await reassignDelivery(
      deliveryId,
      newDriverUserId
    );

    if (!response.success) {
      throw new Error(response.message);
    }

    setSuccess("Delivery reassigned successfully!");

    setSelectedReassignmentDrivers((current) => {
      const updated = { ...current };
      delete updated[deliveryId];
      return updated;
    });

    await fetchDashboardData();
  } catch (err) {
    console.error("Failed to reassign delivery:", err);
    setError(
      err instanceof Error
        ? err.message
        : "Unable to reassign delivery. Please try again."
    );
  } finally {
    setReassigningDeliveryId(null);
  }
};

  const handleLogout = () => {
    localStorage.removeItem("dispatchops_token");
    localStorage.removeItem("dispatchops_user");

    navigate("/login", { replace: true });
  };

  return (
    <div style={{ padding: "24px" }}>
      <header>
        <h1>DispatchOps</h1>
        <p>Dispatcher Control Panel</p>
        <p>Welcome, {user.name || "Dispatcher"}!</p>

        <button onClick={() => navigate("/deliveries")}>
  Manage Deliveries
</button>

<button onClick={() => navigate("/drivers")}>
  Manage Drivers
</button>

        <button onClick={fetchDashboardData} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Dashboard"}
        </button>

        <button onClick={handleLogout}>Logout</button>
      </header>

      <hr />

      <main>
        <h2>Dispatcher Dashboard</h2>

        {error && <p role="alert">{error}</p>}
        {success && <p>{success}</p>}

        {loading ? (
          <p>Loading dashboard data...</p>
        ) : (
          <>
            <section>
              <h3>Overview</h3>

              <article>
                <h4>Pending Deliveries</h4>
                <p>{pendingDeliveries.length}</p>
              </article>

              <article>
                <h4>Available Drivers</h4>
                <p>{availableDrivers.length}</p>
              </article>

              <article>
                <h4>Active Dispatches</h4>
                <p>{activeDispatches.length}</p>
              </article>
            </section>

            <hr />

            <section>
              <h3>Delivery Assignment</h3>

              {pendingDeliveries.length === 0 ? (
                <p>No pending deliveries available.</p>
              ) : (
                pendingDeliveries.map((delivery) => (
                  <article
                    key={delivery.id}
                    style={{
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                      padding: "16px",
                      marginBottom: "16px",
                    }}
                  >
                    <h4>{delivery.trackingNumber}</h4>

                    <p>
                      <strong>Recipient:</strong>{" "}
                      {delivery.recipientName}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      {delivery.recipientPhone}
                    </p>

                    <p>
                      <strong>Pickup:</strong>{" "}
                      {delivery.pickupAddress}
                    </p>

                    <p>
                      <strong>Delivery:</strong>{" "}
                      {delivery.deliveryAddress}
                    </p>

                    <p>
                      <strong>Status:</strong> {delivery.status}
                    </p>

                

                    <label>
                      Select Driver:{" "}
                      <select
                        value={selectedDrivers[delivery.id] ?? ""}
                        onChange={(event) =>
                          handleDriverSelection(
                            delivery.id,
                            event.target.value
                          )
                        }
                        disabled={
                          availableDrivers.length === 0 ||
                          assigningDeliveryId !== null
                        }
                      >
                        <option value="">Choose a driver</option>

                        {availableDrivers.map((driver) => (
                          <option
                            key={driver.id}
                            value={driver.user.id}
                          >
                            {driver.user.name} — {driver.vehicleType || "Vehicle not specified"}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      onClick={() =>
                        handleAssignDelivery(delivery.id)
                      }
                      disabled={
                        !selectedDrivers[delivery.id] ||
                        assigningDeliveryId !== null ||
                        availableDrivers.length === 0
                      }
                    >
                      {assigningDeliveryId === delivery.id
                        ? "Assigning..."
                        : "Assign Delivery"}
                    </button>

                    {availableDrivers.length === 0 && (
                      <p>No available drivers at the moment.</p>
                    )}
                  </article>
                ))
              )}
            </section>

            <hr />

            <section>
              <h3>Active Dispatches</h3>

              {activeDispatches.length === 0 ? (
                <p>No active dispatches currently.</p>
              ) : (
                activeDispatches.map((dispatch) => (
                  <article
                    key={dispatch.id}
                    style={{
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                      padding: "16px",
                      marginBottom: "16px",
                    }}
                  >
                    <h4>{dispatch.trackingNumber}</h4>

                    <p>
                      <strong>Recipient:</strong>{" "}
                      {dispatch.recipientName}
                    </p>

                    <p>
                      <strong>Driver:</strong>{" "}
                      {dispatch.assignedDriver.name}
                    </p>

                    <p>
                      <strong>Driver Phone:</strong>{" "}
                      {dispatch.assignedDriver.driverProfile?.phone || "Not available"}
                    </p>

                    <p>
                      <strong>Status:</strong> {dispatch.status}
                    </p>

                    {dispatch.status === "ASSIGNED" && (
  <div>
    <label>
      Reassign to:{" "}
      <select
        value={selectedReassignmentDrivers[dispatch.id] ?? ""}
        onChange={(event) =>
          setSelectedReassignmentDrivers((current) => ({
            ...current,
            [dispatch.id]: event.target.value,
          }))
        }
        disabled={
          availableDrivers.length === 0 ||
          reassigningDeliveryId !== null
        }
      >
        <option value="">Choose a new driver</option>

        {availableDrivers
          .filter(
            (driver) => driver.user.id !== dispatch.assignedDriver.id
          )
          .map((driver) => (
            <option key={driver.id} value={driver.user.id}>
              {driver.user.name} — {driver.vehicleType || "Vehicle not specified"}
            </option>
          ))}
      </select>
    </label>

    <button
      onClick={() => handleReassignDelivery(dispatch.id)}
      disabled={
        !selectedReassignmentDrivers[dispatch.id] ||
        reassigningDeliveryId !== null
      }
    >
      {reassigningDeliveryId === dispatch.id
        ? "Reassigning..."
        : "Reassign Driver"}
    </button>
  </div>
)}

                  </article>
                ))
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default DispatcherDashboard;