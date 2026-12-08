import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllDeliveries,
  createDelivery,
  cancelDelivery,
  type Delivery,
  type CreateDeliveryInput,
} from "../services/delivery.service";

function Deliveries() {
  const navigate = useNavigate();

  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState<CreateDeliveryInput>({
    recipientName: "",
    recipientPhone: "",
    pickupAddress: "",
    deliveryAddress: "",
    packageDescription: "",
  });

  const user = JSON.parse(
    localStorage.getItem("dispatchops_user") || "{}"
  );

  const fetchDeliveries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllDeliveries();

      setDeliveries(response.deliveries ?? []);
    } catch (err) {
      console.error("Failed to fetch deliveries:", err);
      setError("Unable to load deliveries. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCreateDelivery = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await createDelivery({
        ...formData,
        packageDescription: formData.packageDescription?.trim() || undefined,
      });

      if (!response.success) {
        throw new Error(response.message);
      }

      setSuccess(
        `Delivery created successfully! Tracking number: ${response.delivery.trackingNumber}`
      );

      setFormData({
        recipientName: "",
        recipientPhone: "",
        pickupAddress: "",
        deliveryAddress: "",
        packageDescription: "",
      });

      await fetchDeliveries();
    } catch (err) {
      console.error("Failed to create delivery:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create delivery. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelDelivery = async (deliveryId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this delivery?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(deliveryId);
      setError("");
      setSuccess("");

      const response = await cancelDelivery(deliveryId);

      if (!response.success) {
        throw new Error(response.message);
      }

      setSuccess("Delivery cancelled successfully.");

      await fetchDeliveries();
    } catch (err) {
      console.error("Failed to cancel delivery:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel delivery. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("dispatchops_token");
    localStorage.removeItem("dispatchops_user");

    navigate("/login", { replace: true });
  };

  const getStatusColor = (status: Delivery["status"]) => {
    switch (status) {
      case "PENDING":
        return "#b45309";
      case "ASSIGNED":
        return "#2563eb";
      case "PICKED_UP":
        return "#7c3aed";
      case "IN_TRANSIT":
        return "#0891b2";
      case "DELIVERED":
        return "#15803d";
      case "CANCELLED":
        return "#dc2626";
      default:
        return "#333";
    }
  };

  const canCancel = (status: Delivery["status"]) =>
    status === "PENDING" || status === "ASSIGNED";

  return (
    <div style={{ padding: "24px", maxWidth: "1100px", margin: "0 auto" }}>
      <header>
        <h1>DispatchOps</h1>
        <p>Delivery Management</p>
        <p>Welcome, {user.name || "User"}!</p>

        <button onClick={() => navigate("/dashboard")}>
          Dashboard
        </button>

        <button onClick={fetchDeliveries} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Deliveries"}
        </button>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      <hr />

      <main>
        <h2>Delivery Management</h2>

        {error && (
          <p role="alert" style={{ color: "#dc2626" }}>
            {error}
          </p>
        )}

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        <section
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "20px",
            marginBottom: "28px",
          }}
        >
          <h3>Create New Delivery</h3>

          <form onSubmit={handleCreateDelivery}>
            <div style={{ marginBottom: "12px" }}>
              <label htmlFor="recipientName">Recipient Name</label>
              <br />
              <input
                id="recipientName"
                name="recipientName"
                value={formData.recipientName}
                onChange={handleInputChange}
                required
                style={{ width: "100%", padding: "10px" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label htmlFor="recipientPhone">Recipient Phone</label>
              <br />
              <input
                id="recipientPhone"
                name="recipientPhone"
                type="tel"
                value={formData.recipientPhone}
                onChange={handleInputChange}
                required
                style={{ width: "100%", padding: "10px" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label htmlFor="pickupAddress">Pickup Address</label>
              <br />
              <textarea
                id="pickupAddress"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleInputChange}
                required
                rows={2}
                style={{ width: "100%", padding: "10px" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label htmlFor="deliveryAddress">Delivery Address</label>
              <br />
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                value={formData.deliveryAddress}
                onChange={handleInputChange}
                required
                rows={2}
                style={{ width: "100%", padding: "10px" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label htmlFor="packageDescription">
                Package Description (Optional)
              </label>
              <br />
              <textarea
                id="packageDescription"
                name="packageDescription"
                value={formData.packageDescription ?? ""}
                onChange={handleInputChange}
                rows={2}
                style={{ width: "100%", padding: "10px" }}
              />
            </div>

            <button type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Delivery"}
            </button>
          </form>
        </section>

        <section>
          <h3>All Deliveries ({deliveries.length})</h3>

          {loading ? (
            <p>Loading deliveries...</p>
          ) : deliveries.length === 0 ? (
            <p>No deliveries found. Create your first delivery above.</p>
          ) : (
            deliveries.map((delivery) => (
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
                  <strong>Recipient:</strong> {delivery.recipientName}
                </p>

                <p>
                  <strong>Phone:</strong> {delivery.recipientPhone}
                </p>

                <p>
                  <strong>Pickup:</strong> {delivery.pickupAddress}
                </p>

                <p>
                  <strong>Delivery:</strong> {delivery.deliveryAddress}
                </p>

                {delivery.packageDescription && (
                  <p>
                    <strong>Package:</strong> {delivery.packageDescription}
                  </p>
                )}

                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      color: getStatusColor(delivery.status),
                      fontWeight: "bold",
                    }}
                  >
                    {delivery.status}
                  </span>
                </p>

                <p>
                  <strong>Created:</strong>{" "}
                  {new Date(delivery.createdAt).toLocaleString()}
                </p>

                {canCancel(delivery.status) && (
                  <button
                    onClick={() => handleCancelDelivery(delivery.id)}
                    disabled={cancellingId !== null}
                  >
                    {cancellingId === delivery.id
                      ? "Cancelling..."
                      : "Cancel Delivery"}
                  </button>
                )}
              </article>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default Deliveries;