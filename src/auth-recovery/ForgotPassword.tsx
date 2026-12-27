import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./passwordRecovery.css";

type Props = {
  onBack?: () => void;
};

export default function ForgotPassword({ onBack }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function sendRecoveryLink() {
    setError("");
    setMessage("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError("Please enter your registered email.");
      return;
    }

    setLoading(true);

    try {
      const { error: recoveryError } =
        await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: "https://crusheros.netlify.app/reset-password",
        });

      if (recoveryError) {
        throw recoveryError;
      }

      setMessage(
        "Password reset link sent. Please check your email."
      );
    } catch (err) {
      console.error("Password recovery error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to send recovery link. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="password-recovery-page">
      <div className="password-recovery-card">

        <div className="password-recovery-icon">
          🔐
        </div>

        <h1>Forgot Password?</h1>

        <p>
          Enter your registered email to receive a secure
          password reset link.
        </p>

        <label>
          Registered Email
        </label>

        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              sendRecoveryLink();
            }
          }}
        />

        {error && (
          <div className="password-recovery-error">
            {error}
          </div>
        )}

        {message && (
          <div className="password-recovery-success">
            {message}
          </div>
        )}

        <button
          type="button"
          onClick={sendRecoveryLink}
          disabled={loading}
        >
          {loading
            ? "Sending..."
            : "Send Recovery Link"}
        </button>

        {onBack && (
          <button
            type="button"
            className="password-recovery-back"
            onClick={onBack}
          >
            ← Back to Login
          </button>
        )}

      </div>
    </div>
  );
}
