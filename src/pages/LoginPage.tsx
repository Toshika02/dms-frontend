import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { generateOtp, validateOtp } from "../services/documents";
import { useAuth } from "../store/auth";
import { mobileSchema ,otpValidateSchema } from "../schemas";
import { errMsg } from '../utils/errors';

export default function LoginPage() {
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [error, setError] = useState("");
  const setSession = useAuth((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/search";

 const send = useMutation({
  mutationFn: () => generateOtp(mobile),
  onSuccess: () => { setStep('otp'); setOtp(''); setError(''); },
  onError: (e) => setError(errMsg(e)),
});

const verify = useMutation({
  mutationFn: () => validateOtp(mobile, otp),

  onSuccess: (token) => {
    if (!token) {
      setError("Invalid response: Authentication token not received.");
      return;
    }

    setSession(token, mobile);
    navigate(from, { replace: true });
  },

  onError: (e) => setError(errMsg(e)),
});

const submitMobile = (e: React.FormEvent) => {
  e.preventDefault();
  const r = mobileSchema.safeParse(mobile);
  if (!r.success) return setError(r.error.issues[0].message);
  setError('');
  send.mutate();
};

const submitOtp = (e: React.FormEvent) => {
  e.preventDefault();
  const r = otpValidateSchema.safeParse({ mobile_number: mobile, otp });
  if (!r.success) return setError(r.error.issues[0].message);
  setError('');
  verify.mutate();
};

  return (
    <div className="auth-wrap">
      <div className="auth-hero">
        <h1>
          <i className="bi bi-folder2-open me-2" />
          Document Management
        </h1>
        <p className="mb-4 opacity-75">
          Upload, tag, search and download your documents in one place.
        </p>
        <ul className="p-0">
          <li>
            <i className="bi bi-shield-check me-2" />
            Secure OTP login
          </li>
          <li>
            <i className="bi bi-tags me-2" />
            Smart tagging
          </li>
          <li>
            <i className="bi bi-lightning-charge me-2" />
            Fast search, even with thousands of files
          </li>
        </ul>
      </div>

      <div className="auth-panel">
        <div className="auth-card surface">
          <h4 className="fw-bold mb-1">
            {step === "mobile" ? "Welcome back" : "Verify OTP"}
          </h4>
          <p className="text-muted mb-4">
            {step === "mobile"
              ? "Enter your mobile number to receive an OTP."
              : `We sent a code to ${mobile}.`}
          </p>

          {error && (
            <div className="alert alert-danger py-2 small">
              <i className="bi bi-exclamation-circle me-1" />
              {error}
            </div>
          )}

          {step === "mobile" ? (
            <form onSubmit={submitMobile}>
              <label className="form-label">Mobile number</label>
              <input
                className="form-control mb-3"
                placeholder="10-digit number"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                autoFocus
              />
              <button
                className="btn btn-primary w-100"
                disabled={send.isPending}
              >
                {send.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Sending…
                  </>
                ) : (
                  "Send OTP"
                )}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                verify.mutate();
              }}
            >
              <input
                className="form-control otp-input mb-3"
                placeholder="••••••"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                autoFocus
              />
              <button
                className="btn btn-primary w-100"
                disabled={verify.isPending}
              >
                {verify.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Verifying…
                  </>
                ) : (
                  "Verify & Login"
                )}
              </button>
              <button
                type="button"
                className="btn btn-link w-100 mt-1"
                onClick={() => {
                  setStep("mobile");
                  setError("");
                }}
              >
                Change number
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
