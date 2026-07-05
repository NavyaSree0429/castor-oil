import { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";
import { Mail, KeyRound, Lock, Eye, EyeOff, ArrowLeft, Check, Leaf } from "lucide-react";
import { AuthContext } from "../context/authContext";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleResendOtp = async () => {
    if (!email.trim()) {
      toast.error("Email address is required to resend OTP.");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/auth/forgot-password", { email: email.trim() });
      if (res.data.success) {
        toast.success("OTP Sent Successfully");
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      toast.error(error.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !otp.trim() || !password.trim()) {
      toast.error("Please fill in all inputs.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/reset-password", {
        email: email.trim(),
        otp: otp.trim(),
        password: password.trim(),
      });

      if (res.data.success) {
        toast.success("Password reset successfully! Logging you in...");
        login(res.data.token, res.data.user);
        const from = res.data.user?.role === "admin" ? "/admin/dashboard" : "/";
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Invalid or expired OTP code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border p-8 sm:p-10 rounded-3xl shadow-xl space-y-6">
        
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group justify-center">
            <div className="w-9 h-9 rounded-xl bg-primary text-cream flex items-center justify-center">
              <Leaf className="w-5.5 h-5.5" />
            </div>
            <span className="text-lg font-bold tracking-wider text-secondary-dark dark:text-cream font-serif">
              CASTOR<span className="text-accent">GLOW</span>
            </span>
          </Link>
          <h2 className="text-2xl font-serif font-extrabold text-secondary-dark dark:text-cream">
            Reset Password
          </h2>
          <p className="text-xs text-gray-400">
            Submit your 6-digit verification code and establish a new laboratory checkout password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-sans">
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="customer@glow.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
              />
              <Mail className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                6-Digit OTP Code
              </label>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
                className="text-xs text-primary dark:text-accent hover:underline font-bold font-sans cursor-pointer bg-transparent border-none p-0"
              >
                Resend OTP
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                maxLength="6"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-mono tracking-widest font-bold"
              />
              <KeyRound className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-10 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
              />
              <Lock className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-gray-450 hover:text-primary transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-10 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
              />
              <Lock className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all mt-4"
          >
            {loading ? "Resetting..." : "Reset Password"} <Check className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-cream-dark/30 dark:border-dark-border/20 text-xs text-gray-400">
          <Link
            to="/login"
            className="font-bold text-primary dark:text-accent hover:underline flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
