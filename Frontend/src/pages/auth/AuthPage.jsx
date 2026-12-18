import { useState } from "react";
import { BrandMark } from "../../components/common/BrandMark.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { login, signup } from "../../services/auth_service.js";

export function AuthPage() {
  const { connection, updateConnection, setMessage } = useAuth();
  const [mode, setMode] = useState("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSignup && password !== confirmPassword) {
      setMessage("Passwords do not match.", true);
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        const result = await signup(displayName.trim(), email.trim(), password);
        if (result.access_token) {
          updateConnection(connection.base || "http://127.0.0.1:3001", result.access_token);
          setMessage("Account created successfully.");
        } else {
          setMessage("Account created. Confirm your email, then sign in.");
          setMode("login");
        }
      } else {
        const result = await login(email.trim(), password);
        updateConnection(connection.base || "http://127.0.0.1:3001", result.access_token);
        setMessage("Signed in successfully.");
      }
    } catch (error) {
      setMessage(error.message, true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-screen">
      <div className="auth-card panel">
        <div className="auth-brand">
          <BrandMark width={36} height={36} />
          <strong>Growfolio</strong>
        </div>
        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p>
          {isSignup
            ? "Create an account to manage milestones and review submissions."
            : "Sign in to manage your portfolio milestones and reviews."}
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <div className="field">
              <label htmlFor="signupName">Full name</label>
              <input
                id="signupName"
                name="display_name"
                maxLength={100}
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
          )}
          <div className="field">
            <label htmlFor={isSignup ? "signupEmail" : "loginEmail"}>Email address</label>
            <input
              id={isSignup ? "signupEmail" : "loginEmail"}
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor={isSignup ? "signupPassword" : "loginPassword"}>Password</label>
            <input
              id={isSignup ? "signupPassword" : "loginPassword"}
              name="password"
              type="password"
              minLength={isSignup ? 8 : 1}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {isSignup && (
            <div className="field">
              <label htmlFor="signupConfirm">Confirm password</label>
              <input
                id="signupConfirm"
                name="confirm_password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}
          <button className="button" type="submit" disabled={submitting}>
            {submitting
              ? isSignup
                ? "Creating account…"
                : "Signing in…"
              : isSignup
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
        <button
          className="auth-switch"
          type="button"
          onClick={() => setMode(isSignup ? "login" : "signup")}
        >
          {isSignup ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
      </div>
    </section>
  );
}
