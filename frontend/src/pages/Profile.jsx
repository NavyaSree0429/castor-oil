import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { User, Phone, Mail, MapPin, Edit2, Check, Lock, ShieldCheck, Home, Camera } from "lucide-react";

function Profile() {
  const { user, setUser, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Edit states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [editProfileLoading, setEditProfileLoading] = useState(false);

  // Avatar states
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Change Password states
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  // Addresses State
  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "United States",
  });

  const fetchAddresses = async () => {
    try {
      const res = await API.get("/auth/addresses");
      if (res.data.success) {
        setAddresses(res.data.addresses || []);
      }
    } catch (err) {
      console.error("Error loading addresses:", err);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      fetchAddresses();
    }
  }, [user, authLoading, navigate]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    setEditProfileLoading(true);
    try {
      const res = await API.put("/auth/profile", {
        name: name.trim(),
        phone: phone.trim(),
      });

      if (res.data.success) {
        setUser(res.data.user);
        toast.success("Profile updated successfully!");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setEditProfileLoading(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    setAvatarLoading(true);
    try {
      const res = await API.post("/auth/upload-avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        toast.success("Profile picture updated!");
        setUser((prev) => ({ ...prev, profilePicture: res.data.profilePicture }));
      }
    } catch (err) {
      console.error("Avatar upload error:", err);
      toast.error(err.response?.data?.message || "Failed to upload avatar picture.");
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword.trim() || !newPassword.trim()) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setChangePasswordLoading(true);
    try {
      const res = await API.put("/auth/change-password", {
        oldPassword: oldPassword.trim(),
        newPassword: newPassword.trim(),
      });

      if (res.data.success) {
        toast.success("Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      console.error("Password change error:", err);
      toast.error(err.response?.data?.message || "Failed to change password.");
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (
      !newAddress.fullName ||
      !newAddress.phone ||
      !newAddress.street ||
      !newAddress.city ||
      !newAddress.state ||
      !newAddress.pincode
    ) {
      toast.error("Please fill in all address details.");
      return;
    }

    try {
      const res = await API.post("/auth/addresses", newAddress);
      if (res.data.success) {
        setAddresses(res.data.addresses || []);
        setNewAddress({
          fullName: "",
          phone: "",
          street: "",
          city: "",
          state: "",
          pincode: "",
          country: "United States",
        });
        setShowAddressForm(false);
        toast.success("Shipping address registered!");
      }
    } catch (err) {
      console.error("Add address error:", err);
      toast.error("Failed to register address.");
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const res = await API.delete(`/auth/addresses/${addrId}`);
      if (res.data.success) {
        setAddresses(res.data.addresses || []);
        toast.success("Address removed.");
      }
    } catch (err) {
      console.error("Delete address error:", err);
      toast.error("Failed to remove address.");
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-400">Loading profile data...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream mb-8">
          My Account
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Profile Details Column */}
          <div className="space-y-6">
            {/* Personal Details Card */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-6">
              
              {/* Avatar Section */}
              <div className="flex flex-col items-center gap-3 pb-4 border-b border-cream-dark/35 dark:border-dark-border/30">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary bg-cream-light dark:bg-dark-bg flex items-center justify-center">
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture.startsWith("http") ? user.profilePicture : `${API.defaults.baseURL.replace("/api", "")}${user.profilePicture}`}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-gray-400" />
                    )}
                  </div>
                  <label className="absolute inset-0 rounded-full bg-black/50 text-white text-[10px] font-bold flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-200">
                    <Camera className="w-4 h-4 mb-0.5" />
                    {avatarLoading ? "Saving..." : "Change"}
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={avatarLoading} />
                  </label>
                </div>
                <div className="text-center space-y-0.5">
                  <h3 className="font-serif font-bold text-base text-secondary-dark dark:text-cream leading-tight">
                    {user.name}
                  </h3>
                  <p className="text-[10px] text-gray-400 font-mono font-bold">
                    Referral Code: <span className="text-primary dark:text-accent font-semibold">{user.referralCode || "N/A"}</span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4 font-sans">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">
                    Registered Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full bg-cream/50 dark:bg-dark-bg/50 border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl text-gray-450 font-sans cursor-not-allowed"
                    />
                    <Mail className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
                    />
                    <User className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">
                    Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter phone number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
                    />
                    <Phone className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={editProfileLoading}
                  className="w-full py-2.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors mt-2"
                >
                  <Check className="w-4 h-4" /> Save Profile Details
                </button>
              </form>
            </div>

            {/* Change Password Card */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-cream-dark/35 dark:border-dark-border/30">
                <Lock className="w-5 h-5 text-accent" />
                <h2 className="text-base font-serif font-bold text-secondary-dark dark:text-cream">
                  Change Password
                </h2>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-3 font-sans">
                <div className="space-y-1">
                  <input
                    type="password"
                    required
                    placeholder="Current Password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="password"
                    required
                    placeholder="New Password (min 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="password"
                    required
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={changePasswordLoading}
                  className="w-full py-2 bg-primary hover:bg-primary-dark text-cream text-xs font-bold rounded-lg transition-colors mt-2"
                >
                  {changePasswordLoading ? "Updating..." : "Change Password"}
                </button>
              </form>
            </div>
          </div>

          {/* Shipping Addresses Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-cream-dark/35 dark:border-dark-border/30">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent" />
                  <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                    Shipping Addresses
                  </h2>
                </div>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="px-3.5 py-1.5 bg-primary hover:bg-primary-dark text-cream text-xs font-bold rounded-xl transition-all"
                  >
                    Add Address
                  </button>
                )}
              </div>

              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-cream-light dark:bg-dark-bg border border-cream-dark/50 dark:border-dark-border/50 p-5 rounded-2xl space-y-4 animate-in fade-in duration-200"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans">
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Jane Doe"
                        value={newAddress.fullName}
                        onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                        className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Contact Phone
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="555-0199"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 font-sans">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      Street Address
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Line 1, Apt, Suite"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-sans">
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Springfield"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        State/Prov
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="IL"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Pincode/ZIP
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="62704"
                        value={newAddress.pincode}
                        onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                        className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Country
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="United States"
                        value={newAddress.country}
                        onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                        className="w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2 font-sans">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-2 border border-cream-dark dark:border-dark-border text-xs font-semibold rounded-lg text-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary text-cream text-xs font-semibold rounded-lg"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">
                  No registered addresses found. Add one for shipping checkouts.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="border border-cream-dark/60 dark:border-dark-border/60 p-4 rounded-2xl flex flex-col justify-between space-y-4 hover:border-gray-300 dark:hover:border-gray-700 transition-all bg-cream-light/30 dark:bg-dark-bg/20 animate-in fade-in"
                    >
                      <div className="space-y-1 text-sm font-sans">
                        <p className="font-bold flex items-center gap-1 text-secondary-dark dark:text-cream">
                          <Home className="w-3.5 h-3.5 text-accent" /> {addr.fullName}
                        </p>
                        <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed">
                          {addr.street}, {addr.city}, {addr.state} - {addr.pincode}, {addr.country}
                        </p>
                        <p className="text-[10px] text-gray-400">Phone: {addr.phone}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="text-xs font-bold text-red-500 hover:text-red-650 text-left pt-2 border-t border-cream-dark/35 dark:border-dark-border/20"
                      >
                        Delete Address
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-cream-dark/35 dark:border-dark-border/30">
                <ShieldCheck className="w-5 h-5 text-accent" />
                <h2 className="text-base font-serif font-bold text-secondary-dark dark:text-cream">
                  Account Policies
                </h2>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed font-sans">
                Your role is registered as <strong>{user.role}</strong>. For account deletion or billing invoice corrections, please contact our laboratory support ticket desk. All data is processed in accordance with the organic extraction safety acts.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Profile;