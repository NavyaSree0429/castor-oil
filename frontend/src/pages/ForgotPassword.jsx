import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";
import { Mail, ArrowLeft, ArrowRight, Leaf } from "lucide-react";
import { AuthContext } from "../context/authContext";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    const initializeGoogle = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || "717904037599-4d6j7uof5i2v8i28131379c137452e.apps.googleusercontent.com",
          callback: handleGoogleCredentialResponse,
        });

        window.google.accounts.id.renderButton(
          document.getElementById("googleSignInDiv"),
          { theme: "outline", size: "large", width: "100%", shape: "pill" }
        );
      }
    };

    if (window.google) {
      initializeGoogle();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          initializeGoogle();
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, []);

  const handleGoogleCredentialResponse = async (response) => {
    setLoading(true);
    try {
      const res = await API.post("/auth/google", { token: response.credential });
      if (res.data.success) {
        toast.success(`Welcome, ${res.data.user?.name || "Customer"}!`);
        login(res.data.token, res.data.user);
        navigate("/");
      }
    } catch (error) {
      console.error("Google Auth error:", error);
      toast.error(error.response?.data?.message || "Google Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleMockGoogleLogin = async () => {
    setLoading(true);
    try {
      const res = await API.post("/auth/google", { token: "mock_google_token_navya" });
      if (res.data.success) {
        toast.success(`Welcome back, ${res.data.user?.name || "Customer"}!`);
        login(res.data.token, res.data.user);
        navigate("/");
      }
    } catch (error) {
      console.error("Mock Google Auth error:", error);
      toast.error(error.response?.data?.message || "Google Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/forgot-password", { email: email.trim() });
      if (res.data.success) {
        toast.success("Verification OTP code sent to your email!");
        navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
      }
    } catch (error) {
      console.error("Forgot password API request failure:", error);
      toast.error(error.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border p-8 sm:p-10 rounded-3xl shadow-xl space-y-6">
        
        {/* Brand Banner */}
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
            Forgot Password
          </h2>
          <p className="text-xs text-gray-400">
            Provide your registered email address below, and we will dispatch a 6-digit OTP verification code.
          </p>
        </div>

        {/* Form panel */}
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 mt-6"
          >
            {loading ? "Sending..." : "Continue"} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-cream-dark/50 dark:border-dark-border/40"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase tracking-wider font-semibold font-sans">Or</span>
          <div className="flex-grow border-t border-cream-dark/50 dark:border-dark-border/40"></div>
        </div>

        {/* Google Sign In container */}
        <div className="w-full flex flex-col gap-3">
          <div id="googleSignInDiv" className="w-full flex justify-center"></div>
          <button
            type="button"
            onClick={handleMockGoogleLogin}
            disabled={loading}
            className="w-full py-2.5 px-4 border border-cream-dark dark:border-dark-border text-sm font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-cream-light dark:hover:bg-dark-bg text-secondary-dark dark:text-cream transition-colors duration-200 cursor-pointer shadow-sm"
          >
            <svg className="w-4.5 h-4.5 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.21-.63-.35-1.3-.35-1.99z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z"/>
            </svg>
            Continue with Google (Local Demo)
          </button>
        </div>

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

export default ForgotPassword;
