import { useNavigate } from "react-router-dom";

function DispatcherDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("dispatchops_user") || "{}"
  );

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

        <button onClick={handleLogout}>Logout</button>
      </header>

      <hr />

      <main>
        <h2>Dispatcher Dashboard</h2>

        <section>
          <h3>Overview</h3>

          <div>
            <article>
              <h4>Pending Deliveries</h4>
              <p>0</p>
            </article>

            <article>
              <h4>Available Drivers</h4>
              <p>0</p>
            </article>

            <article>
              <h4>Active Dispatches</h4>
              <p>0</p>
            </article>
          </div>
        </section>

        <hr />

        <section>
          <h3>Delivery Assignment</h3>
          <p>Pending deliveries will appear here.</p>
        </section>

        <hr />

        <section>
          <h3>Active Dispatches</h3>
          <p>Currently assigned deliveries will appear here.</p>
        </section>
      </main>
    </div>
  );
}

export default DispatcherDashboard;