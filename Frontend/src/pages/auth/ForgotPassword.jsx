import { useState } from 'react';
import {
  ArrowLeft, MailCheck, Send, Eye, EyeOff
} from 'lucide-react';
import { images } from '../../assets/images';
import { authApi } from '../../services/authService';

function PasswordField({ id, label, value, onChange, placeholder }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>

      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          className="input-field"
          style={{ paddingRight: 44 }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          minLength={15}
          maxLength={128}
          placeholder={placeholder}
          required
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          style={{
            position: 'absolute',
            right: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            display: 'inline-flex',
          }}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const requestCode = async () => {
    if (loading) return;

    setError('');
    setLoading(true);

    try {
      const data = await authApi.requestPasswordReset(email.trim());

      if (!data?.challenge_id) {
        throw new Error('Unable to request verification code.');
      }

      setChallengeId(data.challenge_id);
      setOtp('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!challengeId) {
      await requestCode();
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError('Enter a valid 6-digit OTP.');
      return;
    }

    if (password.length < 15 || password.length > 128) {
      setError('Password must contain 15–128 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await authApi.resetPassword({
        email: email.trim(),
        challenge_id: challengeId,
        otp,
        new_password: password,
      });

      setPassword('');
      setConfirmPassword('');
      setOtp('');
      setChallengeId('');
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual-pane">
        <div>
          <img
            src={images.logo}
            alt="EduAdapt AI"
            style={{ height: 58, objectFit: 'contain' }}
          />
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center'
        }}>
          <img
            src={images.robots.thinking}
            alt="AI Robot helper"
            className="illustration-contain doodle-float"
            style={{ width: 220 }}
          />
        </div>

        <div className="badge badge-lavender">
          Email Verification
        </div>
      </div>

      <div className="auth-form-pane">
        <div className="auth-form-card">

          {success ? (
            <div style={{ textAlign: 'center' }}>
              <MailCheck size={48} />

              <h2>Password Reset Successful!</h2>

              <p>You can now log in with your new password.</p>
            </div>
          ) : (
            <>
              <h1 style={{
                fontSize: '1.6rem',
                fontWeight: 900
              }}>
                {challengeId ? 'Reset Password' : 'Forgot Password?'}
              </h1>

              {error && (
                <div
                  role="alert"
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-peach)',
                    marginBottom: 14
                  }}
                >
                  {error}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16
                }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-email">
                    Email Address
                  </label>

                  <input
                    id="reset-email"
                    type="email"
                    className="input-field"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    readOnly={Boolean(challengeId) || loading}
                    required
                  />
                </div>

                {challengeId && (
                  <>
                    <small role="status">
                      If the account exists, a verification
                      code will be sent to your email.
                    </small>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reset-otp">
                        Verification Code
                      </label>

                      <input
                        id="reset-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        className="input-field"
                        value={otp}
                        maxLength={6}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, ''))
                        }
                        placeholder="Enter 6-digit OTP"
                        required
                      />
                    </div>

                    <PasswordField
                      id="new-password"
                      label="New Password"
                      value={password}
                      onChange={setPassword}
                      placeholder="Minimum 15 characters"
                    />

                    <PasswordField
                      id="confirm-password"
                      label="Confirm Password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="Confirm your password"
                    />

                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={requestCode}
                      disabled={loading}
                    >
                      Resend OTP
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={loading}
                      onClick={() => {
                        setChallengeId('');
                        setOtp('');
                        setPassword('');
                        setConfirmPassword('');
                        setError('');
                      }}
                    >
                      Change Email
                    </button>
                  </>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={loading}
                >
                  <Send size={16} />
                  {loading
                    ? 'Please wait...'
                    : challengeId
                      ? 'Reset Password'
                      : 'Send Verification Code'}
                </button>
              </form>
            </>
          )}

          <div style={{
            marginTop: 22,
            textAlign: 'center'
          }}>
            <a
              href="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 700,
                color: 'var(--color-lavender-deep)'
              }}
            >
              <ArrowLeft size={16} />
              Back to Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}