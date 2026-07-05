import { useState, useContext, useEffect } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import { CartContext } from "../context/cartContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { ShieldCheck, ShoppingCart, CreditCard, ArrowLeft, Plus, MapPin, Tag, Landmark } from "lucide-react";

function Checkout() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const { cart, totalPrice, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Address State
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  
  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState("stripe"); // stripe or cod

  const fetchAddresses = async () => {
    try {
      const res = await API.get("/auth/addresses");
      if (res.data.success) {
        const list = res.data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddressId(list[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }
    if (!authLoading && cart.length === 0) {
      navigate("/cart");
      return;
    }
    if (user) {
      fetchAddresses();
    }
  }, [user, authLoading, cart, navigate]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.warning("Please type a coupon code.");
      return;
    }

    setCouponLoading(true);
    try {
      const res = await API.post("/coupons/apply", {
        code: couponCode.trim(),
        purchaseAmount: totalPrice,
      });
      if (res.data.success) {
        setAppliedCoupon(res.data.coupon);
        toast.success(`Coupon applied: $${res.data.coupon.discountValue.toFixed(2)} discount!`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to apply coupon.");
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!agreeTerms) {
      toast.warning("Please agree to our laboratory terms and sales policies first!");
      return;
    }

    if (addresses.length === 0) {
      toast.error("Please add a shipping address in your profile first!");
      return;
    }

    const selectedAddr = addresses.find((a) => a._id === selectedAddressId);
    if (!selectedAddr) {
      toast.error("Please select a shipping address!");
      return;
    }

    setCheckoutLoading(true);

    if (paymentMethod === "stripe") {
      try {
        // Save selected address to restore upon successful payment confirmation
        localStorage.setItem("checkout_address", JSON.stringify(selectedAddr));

        const res = await API.post("/orders/checkout", {
          couponCode: appliedCoupon?.code || "",
        });
        if (res.data.success && res.data.url) {
          toast.info("Redirecting securely to Stripe checkout...");
          window.location.href = res.data.url;
        } else {
          toast.error("Failed to initialize Stripe payment session.");
          setCheckoutLoading(false);
        }
      } catch (error) {
        console.error("Checkout creation error:", error);
        toast.error(error.response?.data?.message || "Failed to initiate checkout.");
        setCheckoutLoading(false);
      }
    } else {
      // Cash on Delivery
      try {
        const res = await API.post("/orders/cod", {
          products: cart.map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
          })),
          shippingAddress: selectedAddr,
          couponCode: appliedCoupon?.code || "",
          isFromCart: true,
        });

        if (res.data.success) {
          toast.success("COD Order placed successfully!");
          clearCart();
          navigate("/orders");
        }
      } catch (error) {
        console.error("COD placement error:", error);
        toast.error(error.response?.data?.message || "Failed to place COD order.");
      } finally {
        setCheckoutLoading(false);
      }
    }
  };

  const discount = appliedCoupon ? appliedCoupon.discountValue : 0;
  const afterDiscount = totalPrice - discount;
  const shippingCost = afterDiscount >= 50 ? 0 : 5.99;
  const grandTotal = afterDiscount + shippingCost;

  if (authLoading || cart.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-400 font-sans">Loading checkout details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-2 mb-6">
          <RouterLink
            to="/cart"
            className="p-1.5 rounded-full hover:bg-cream-dark/30 dark:hover:bg-dark-border text-gray-400 hover:text-gray-650 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </RouterLink>
          <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
            Review Order
          </h1>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Shipping Addresses & Products */}
          <div className="flex-grow w-full space-y-6">
            
            {/* Address Selection */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cream-dark/30">
                <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                  Select Shipping Address
                </h2>
                <RouterLink
                  to="/profile"
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Manage Addresses
                </RouterLink>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-6 space-y-3 font-sans">
                  <p className="text-sm text-gray-400">No shipping addresses registered yet.</p>
                  <RouterLink to="/profile" className="inline-block px-4 py-2 bg-primary text-cream text-xs font-bold rounded-xl shadow-sm">
                    Add Shipping Address
                  </RouterLink>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 font-sans">
                  {addresses.map((addr) => (
                    <label
                      key={addr._id}
                      className={`flex items-start gap-3 border p-4 rounded-2xl cursor-pointer hover:border-gray-350 dark:hover:border-gray-700 transition-all ${
                        selectedAddressId === addr._id
                          ? "bg-cream-light/35 dark:bg-dark-bg/30 border-primary dark:border-accent"
                          : "border-cream-dark/50 dark:border-dark-border/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingAddress"
                        value={addr._id}
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                        className="mt-1 text-primary focus:ring-primary border-cream-dark"
                      />
                      <div className="text-xs space-y-0.5 text-gray-500 dark:text-gray-400">
                        <p className="font-bold flex items-center gap-1 text-secondary-dark dark:text-cream text-sm">
                          <MapPin className="w-3.5 h-3.5 text-accent" /> {addr.fullName}
                        </p>
                        <p>{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                        <p>{addr.country} | Phone: {addr.phone}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Products Summary */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
              <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream pb-2 border-b border-cream-dark/30">
                Purchased Extracts
              </h2>
              <div className="divide-y divide-cream-dark/30 dark:divide-dark-border/25 max-h-[250px] overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div key={item._id} className="flex justify-between items-center py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border bg-cream-light flex-shrink-0">
                        <img
                          src={item.product.images?.[0] || "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=100&auto=format&fit=crop"}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-secondary-dark dark:text-cream line-clamp-1">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-gray-400 font-sans">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-secondary-dark dark:text-cream font-sans">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-cream-dark/30 dark:border-dark-border/25 space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-500 leading-relaxed font-sans">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded text-primary focus:ring-primary border-cream-dark"
                  />
                  <span>
                    I understand that payments are handled securely. I agree to the organic extraction sales conditions, shipping terms, and return policies.
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Checkout Totals & Billing details */}
          <div className="w-full md:w-80 space-y-4 flex-shrink-0">
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4 font-sans">
              <h3 className="text-sm font-bold uppercase tracking-wider text-secondary dark:text-accent font-serif pb-2 border-b border-cream-dark/30">
                Payment Details
              </h3>

              {/* Coupon Codes */}
              <div className="space-y-1.5 pb-2">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                  Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="WELCOME-10"
                    disabled={appliedCoupon !== null}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-grow bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs px-3 py-2 rounded-xl focus:outline-none uppercase font-semibold tracking-wider text-gray-700 dark:text-cream"
                  />
                  {appliedCoupon ? (
                    <button
                      onClick={() => { setAppliedCoupon(null); setCouponCode(""); }}
                      className="px-2.5 bg-red-50 text-red-500 text-xs font-bold rounded-xl border border-red-200"
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                      className="px-3 bg-primary text-cream text-xs font-bold rounded-xl shadow-sm"
                    >
                      Apply
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-1.5 pb-2 border-t border-cream-dark/30 pt-3">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                  Payment Method
                </label>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-600 dark:text-gray-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="stripe"
                      checked={paymentMethod === "stripe"}
                      onChange={() => setPaymentMethod("stripe")}
                      className="text-primary focus:ring-primary border-cream-dark"
                    />
                    <CreditCard className="w-4 h-4 text-accent" />
                    <span>Credit Card (Stripe)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-600 dark:text-gray-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="text-primary focus:ring-primary border-cream-dark"
                    />
                    <Landmark className="w-4 h-4 text-primary" />
                    <span>Cash on Delivery (COD)</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400 border-t border-cream-dark/30 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-secondary-dark dark:text-cream">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-red-500 font-bold">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-secondary-dark dark:text-cream">
                    {shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-cream-dark/35 dark:border-dark-border/30 flex justify-between items-baseline">
                <span className="text-sm font-bold text-secondary-dark dark:text-cream">
                  Grand Total
                </span>
                <span className="font-serif font-extrabold text-xl text-primary dark:text-accent font-sans">
                  ${grandTotal.toFixed(2)}
                </span>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={checkoutLoading}
                className="w-full py-3.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-colors mt-2"
              >
                {checkoutLoading ? (
                  "Processing order..."
                ) : paymentMethod === "stripe" ? (
                  <>
                    <CreditCard className="w-4 h-4" /> Place Order via Stripe
                  </>
                ) : (
                  <>
                    <Landmark className="w-4 h-4" /> Complete COD Order
                  </>
                )}
              </button>
            </div>

            <div className="bg-cream-light dark:bg-dark-card border border-cream-dark/50 p-4 rounded-2xl flex items-center gap-3 text-xs text-gray-400 font-sans">
              <ShieldCheck className="w-8 h-8 text-primary flex-shrink-0" />
              <span>
                Checkout securely. Data transmission is fully encrypted and PCI compliant.
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Checkout;