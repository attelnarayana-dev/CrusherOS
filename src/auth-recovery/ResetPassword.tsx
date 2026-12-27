import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./passwordRecovery.css";

type Props = {
  onCompleted?: () => void;
};

export default function ResetPassword({
  onCompleted,
}: Props) {

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function resetPassword() {

    setError("");
    setMessage("");

    if (!password || !confirmPassword) {
      setError("Please enter both password fields.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    setLoading(true);

    try {

      const { error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) {
        throw updateError;
      }

      setMessage(
        "Password updated successfully."
      );

      setPassword("");
      setConfirmPassword("");

      onCompleted?.();

    } catch (err) {

      console.error(
        "Password reset error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update password."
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

        <h1>
          Create New Password
        </h1>

        <p>
          Enter a new password for your
          CrusherOS account.
        </p>


        <label>
          New Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          placeholder="Enter new password"
          autoComplete="new-password"
        />


        <label>
          Confirm Password
        </label>

        <input
          type="password"
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(
              event.target.value
            )
          }
          placeholder="Confirm new password"
          autoComplete="new-password"
        />


        <div className="password-recovery-hint">
          Use at least 8 characters.
        </div>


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
          onClick={resetPassword}
          disabled={loading}
        >
          {loading
            ? "Updating..."
            : "Update Password"}
        </button>

      </div>

    </div>

  );
}
