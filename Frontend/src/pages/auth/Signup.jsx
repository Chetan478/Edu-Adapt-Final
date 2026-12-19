import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { images } from '../../assets/images';
import { useAuth } from '../../hooks/useAuth';
import GenderSelectionCards from '../../components/illustrations/GenderSelectionCards';
import { authApi } from '../../services/authService';

export default function Signup() {
  const { signup, login } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [selectedGender, setSelectedGender] = useState('neutral');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [loading, setLoading] = useState(false);

const sendOTP = async () => {
  const data = await authApi.requestOTP(email.trim());

  if (!data?.challenge_id) {
    throw new Error('Unable to start email verification.');
  }

  setChallengeId(data.challenge_id);
  setOtp('');
};

const handleResend = async () => {
  if (loading) return;

  setLoading(true);
  setError('');

  try {
    await sendOTP();
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

const handleSubmit = async (e) => {
  e.preventDefault();

  if (loading) return;

  if (!fullName.trim() || !email.trim() || !password) {
    setError('Please complete all required fields.');
    return;
  }

  if (password !== confirmPassword) {
    setError('Passwords do not match.');
    return;
  }

  if (password.length < 15) {
    setError('Password must contain at least 15 characters.');
    return;
  }

  if (!agreed) {
    setError('Please accept the Terms and Conditions.');
    return;
  }

  if (challengeId && !/^\d{6}$/.test(otp)) {
    setError('Please enter a valid 6-digit OTP.');
    return;
  }

  setError('');
  setLoading(true);

  try {
    if (!challengeId) {
      await sendOTP();
      return;
    }

    await signup({
      full_name: fullName.trim(),
      email: email.trim(),
      password,
      challenge_id: challengeId,
      otp,
    });

    let signedInUser;
    try {
      signedInUser = await login({
        email: email.trim(),
        password,
        rememberMe: false,
      });
    } catch {
      navigate('/login', { replace: true });
      return;
    }

    navigate('/onboarding', {
      replace: true,
      state: { signupGender: selectedGender, userId: signedInUser.id },
    });
  } catch (err) {
    setError(err.message || 'Registration failed.');
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="auth-page">
      <div className="auth-visual-pane">
        <img
          src={images.decorations.blueBlob}
          alt=""
          style={{ position: 'absolute', top: -20, left: -20, width: 240, opacity: 0.45 }}
        />
        <img
          src={images.decorations.sparkles}
          alt=""
          style={{ position: 'absolute', bottom: 40, right: 30, width: 140, opacity: 0.65 }}
        />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <img src={images.logo} alt="EduAdapt AI" style={{ height: 60, objectFit: 'contain' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center' }}>
          <img
            src={images.robots.graduation}
            alt="AI Graduation Robot"
            className="illustration-contain doodle-float"
            style={{ width: 220 }}
          />
          <img
            src={images.doodles.graduationBooks}
            alt="Academic books"
            className="illustration-contain"
            style={{ width: 170, alignSelf: 'flex-end' }}
          />
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span className="badge badge-lavender">Optional Mascot Personalization</span>
          <span className="badge badge-mint">Email Verification</span>
        </div>
      </div>

      <div className="auth-form-pane">
        <div className="auth-form-card" style={{ maxWidth: 520 }}>
          <h1 style={{ fontSize: '1.55rem', fontWeight: 900, textAlign: 'center' }}>
            Create Your Account
          </h1>
          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-peach)',
                color: 'var(--color-deep-navy)',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label htmlFor="signup-name" className="form-label">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Vyoma Patel"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-email" className="form-label">
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vyoma@university.edu"
                readOnly={Boolean(challengeId) || loading}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label htmlFor="signup-password" className="form-label">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="signup-password"
                    type={showPass ? 'text' : 'password'}
                    className="input-field"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    minLength={15}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="signup-confirm" className="form-label">
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  type={showPass ? 'text' : 'password'}
                  className="input-field"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">
                Choose Your Study Illustration <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(Optional)</span>
              </span>
              <GenderSelectionCards value={selectedGender} onChange={setSelectedGender} />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span>I agree to the EduAdapt AI Terms & Conditions and Privacy Policy</span>
            </label>
            
            {challengeId && (
              <div className="form-group">
                <label htmlFor="signup-otp" className="form-label">
                  Email Verification Code
                </label>

                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="input-field"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, ''))
                  }
                  required
                />

                <small role="status">
                  Verification code sent to {email}.
                </small>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={handleResend}
                    disabled={loading}
                  >
                    Resend OTP
                  </button>

                  <button
                    type="button"
                    className="btn"
                    disabled={loading}
                    onClick={() => {
                      setChallengeId('');
                      setOtp('');
                      setError('');
                    }}
                  >
                    Change Email
                  </button>
                </div>
              </div>
            )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : challengeId
                ? 'Verify & Create Account'
                : 'Send Verification Code'}

            <ArrowRight size={17} />
          </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 800, color: 'var(--color-lavender-deep)' }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
