import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getMyAssignedDeliveries,
  updateMyDeliveryStatus,
  type Delivery,
  type DriverDeliveryStatus,
} from "../services/delivery.service";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("dispatchops_user") || "{}"
  );

  const role = user.role;

  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingDeliveryId, setUpdatingDeliveryId] = useState<string | null>(
    null
  );

  const fetchDeliveries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyAssignedDeliveries();
      setDeliveries(response.deliveries ?? []);
    } catch (err) {
      console.error("Failed to fetch assigned deliveries:", err);
      setError("Unable to load your assigned deliveries. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role === "DRIVER") {
      fetchDeliveries();
    }
  }, [role, fetchDeliveries]);

  const handleStatusUpdate = async (
    deliveryId: string,
    status: DriverDeliveryStatus
  ) => {
    try {
      setUpdatingDeliveryId(deliveryId);
      setError("");

      const response = await updateMyDeliveryStatus(deliveryId, status);

      if (!response.success) {
        throw new Error(response.message || "Status update failed");
      }

      // Remove completed deliveries from the active list.
      if (status === "DELIVERED") {
        setDeliveries((current) =>
          current.filter((delivery) => delivery.id !== deliveryId)
        );
      } else {
        // Update the delivery card with its latest status.
        setDeliveries((current) =>
          current.map((delivery) =>
            delivery.id === deliveryId
              ? response.delivery
              : delivery
          )
        );
      }
    } catch (err) {
      console.error("Failed to update delivery status:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update delivery status. Please try again."
      );
    } finally {
      setUpdatingDeliveryId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("dispatchops_token");
    localStorage.removeItem("dispatchops_user");

    navigate("/login", { replace: true });
  };

  return (
    <div>
      <h1>DispatchOps Dashboard</h1>

      <p>Welcome, {user.name || "User"}!</p>
      <p>Your Role: {role}</p>

    {role === "ADMIN" && (
  <section>
    <h2>Admin Dashboard</h2>
    <p>
      Manage users, drivers, deliveries and dispatch operations.
    </p>

    <button onClick={() => navigate("/dispatcher")}>
      Go to Dispatcher Dashboard
    </button>

    <button onClick={() => navigate("/admin")}>
      Go to Admin Management
    </button>
  </section>
)}  

    {role === "DISPATCHER" && (
  <section>
    <h2>Dispatcher Dashboard</h2>
    <p>Manage deliveries and assign drivers.</p>

    <button onClick={() => navigate("/dispatcher")}>
      Go to Dispatcher Dashboard
    </button>
  </section>
)}  

      {role === "DRIVER" && (
        <section>
          <h2>Driver Dashboard</h2>

          <h3>My Assigned Deliveries</h3>

          {loading && <p>Loading your deliveries...</p>}

          {error && <p role="alert">{error}</p>}

          {!loading && !error && deliveries.length === 0 && (
            <p>You currently have no active assigned deliveries.</p>
          )}

          {!loading && deliveries.length > 0 && (
            <div>
              <p>Total Active Deliveries: {deliveries.length}</p>

              {deliveries.map((delivery) => {
                const isUpdating =
                  updatingDeliveryId === delivery.id;

                return (
                  <article
                    key={delivery.id}
                    style={{
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                      padding: "16px",
                      marginBottom: "16px",
                    }}
                  >
                    <h3>{delivery.trackingNumber}</h3>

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

                    {delivery.packageDescription && (
                      <p>
                        <strong>Package:</strong>{" "}
                        {delivery.packageDescription}
                      </p>
                    )}

                    {delivery.status === "ASSIGNED" && (
                      <button
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(
                            delivery.id,
                            "PICKED_UP"
                          )
                        }
                      >
                        {isUpdating ? "Updating..." : "Pick Up"}
                      </button>
                    )}

                    {delivery.status === "PICKED_UP" && (
                      <button
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(
                            delivery.id,
                            "IN_TRANSIT"
                          )
                        }
                      >
                        {isUpdating ? "Updating..." : "Start Transit"}
                      </button>
                    )}

                    {delivery.status === "IN_TRANSIT" && (
                      <button
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(
                            delivery.id,
                            "DELIVERED"
                          )
                        }
                      >
                        {isUpdating ? "Updating..." : "Mark Delivered"}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {!["ADMIN", "DISPATCHER", "DRIVER"].includes(role) && (
        <p>
          Unable to identify your account role. Please sign in again.
        </p>
      )}

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Dashboard;