import { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import { toast } from "react-toastify";
import { Eye, EyeOff, Lock, Mail, User as UserIcon, Tag, ArrowRight, Leaf } from "lucide-react";

function Register() {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error("Please fill in all inputs.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        referralCode: referralCode.trim(),
      });

      if (res.data.success) {
        toast.success(res.data.message || "Account created successfully!");
        login(res.data.token, res.data.user);
      }
    } catch (error) {
      console.error("Registration failure:", error);
      toast.error(error.response?.data?.message || "Failed to create an account.");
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
            Create Account
          </h2>
          <p className="text-xs text-gray-400">
            Sign up to unlock order tracking and secure lab checkouts.
          </p>
        </div>

        {/* Form panel */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              Full Name
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
              />
              <UserIcon className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="jane@glow.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
              />
              <Mail className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              Password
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
                className="absolute right-3.5 top-3.5 text-gray-455 hover:text-primary transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
              Referral Code (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="CG-XXXX-123"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans uppercase"
              />
              <Tag className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 mt-6"
          >
            {loading ? "Registering..." : "Create Account"} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-cream-dark/30 dark:border-dark-border/20 text-xs text-gray-400 font-sans">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-primary dark:text-accent hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;