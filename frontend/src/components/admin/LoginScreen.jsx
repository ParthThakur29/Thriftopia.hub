import { useState } from "react";

export default function LoginScreen({ onLogin, hasError }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="login-screen" id="loginScreen">
      <div className="login-card">
        <div className="brand">THRIFTOPIA</div>
        <span className="login-eyebrow">// admin access</span>
        <h1>Owner login</h1>
        <p className="hint">This panel controls live inventory and order data for the storefront. Staff only.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="loginUser">Username</label>
            <input id="loginUser" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="loginPass">Password</label>
            <input id="loginPass" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <p className={`login-error${hasError ? " show" : ""}`}>Incorrect username or password.</p>
          <button className="modal-submit" type="submit">Log in</button>
        </form>
        <p className="login-note">
          Default demo credentials: <b>admin</b> / <b>goodbones123</b>
          <br />(Set ADMIN_USERNAME / ADMIN_PASSWORD env vars on the backend to change these.)
        </p>
      </div>
    </div>
  );
}
