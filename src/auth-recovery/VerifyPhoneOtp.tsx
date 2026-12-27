import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./passwordRecovery.css";

type Props = {
  phone: string;
  onVerified?: () => void;
  onBack?: () => void;
};

export default function VerifyPhoneOtp({
  phone,
  onVerified,
  onBack,
}: Props) {

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function verifyOtp() {

    setError("");
    setMessage("");

    const cleanOtp = otp.trim();

    if (!cleanOtp) {
      setError("Please enter the OTP.");
      return;
    }

    if (cleanOtp.length < 6) {
      setError("Please enter the complete OTP.");
      return;
    }

    setLoading(true);

    try {

      const { error: verifyError } =
        await supabase.auth.verifyOtp({
          phone,
          token: cleanOtp,
          type: "sms",
        });

      if (verifyError) {
        throw verifyError;
      }

      setMessage("OTP verified successfully.");

      onVerified?.();

    } catch (err) {

      console.error(
        "OTP verification error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Invalid OTP. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }


  async function resendOtp() {

    setError("");
    setMessage("");

    setResending(true);

    try {

      const { error: resendError } =
        await supabase.auth.signInWithOtp({
          phone,
        });

      if (resendError) {
        throw resendError;
      }

      setMessage("A new OTP has been sent.");

    } catch (err) {

      console.error(
        "Resend OTP error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to resend OTP."
      );

    } finally {

      setResending(false);

    }
  }


  return (

    <div className="password-recovery-page">

      <div className="password-recovery-card">

        <div className="password-recovery-icon">
          📱
        </div>

        <h1>Verify OTP</h1>

        <p>
          Enter the OTP sent to
        </p>

        <strong className="password-recovery-phone">
          {phone}
        </strong>


        <label>
          OTP
        </label>

        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={otp}
          onChange={(event) =>
            setOtp(
              event.target.value.replace(/\D/g, "")
            )
          }
          placeholder="Enter 6-digit OTP"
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
          onClick={verifyOtp}
          disabled={loading}
        >
          {loading
            ? "Verifying..."
            : "Verify OTP"}
        </button>


        <button
          type="button"
          className="password-recovery-secondary"
          onClick={resendOtp}
          disabled={resending}
        >
          {resending
            ? "Sending..."
            : "Resend OTP"}
        </button>


        {onBack && (
          <button
            type="button"
            className="password-recovery-back"
            onClick={onBack}
          >
            ← Change Phone Number
          </button>
        )}

      </div>

    </div>

  );
}
