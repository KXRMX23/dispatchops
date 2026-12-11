import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, getCurrentUser } from "../services/auth.service";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login({ email, password });

      const token = response.token ?? response.accessToken;

      if (!token) {
        throw new Error(
          "Login response did not contain an authentication token."
        );
      }

      localStorage.setItem("dispatchops_token", token);

      const userResponse = await getCurrentUser();

      if (!userResponse.success || !userResponse.user) {
        throw new Error("Unable to retrieve user details.");
      }

      const user = userResponse.user;

      localStorage.setItem(
        "dispatchops_user",
        JSON.stringify(user)
      );

      // Redirect based on the authenticated user's role.
      if (user.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err: unknown) {
      localStorage.removeItem("dispatchops_token");
      localStorage.removeItem("dispatchops_user");

      const message =
        err instanceof Error
          ? err.message
          : "Login failed. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <form onSubmit={handleSubmit}>
          <h1>DispatchOps</h1>
          <p>Sign in to your account</p>

          {error && <p className="error-message">{error}</p>}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label htmlFor="password">Password</label>

          <div className="password-container">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="registration-section">
          <p>New to DispatchOps?</p>

          <Link to="/register" className="register-button">
            + Create New Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;