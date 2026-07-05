import { useEffect, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CartContext } from "../context/cartContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CheckCircle, ShoppingBag, ArrowRight } from "lucide-react";

function PaymentSuccess() {
  const { clearCart } = useContext(CartContext);
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    const confirmOrder = async () => {
      if (sessionId) {
        try {
          const addressSaved = localStorage.getItem("checkout_address");
          const shippingAddress = addressSaved ? JSON.parse(addressSaved) : null;
          await API.post("/orders/confirm", { sessionId, shippingAddress });
          localStorage.removeItem("checkout_address");
        } catch (error) {
          console.error("Failed to confirm order payment:", error);
        }
      }
      clearCart();
    };
    confirmOrder();
  }, [sessionId]);

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border p-8 rounded-3xl shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
          
          <div className="w-20 h-20 bg-green-50 dark:bg-green-950/20 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold font-serif dark:text-cream">Order Successful!</h1>
            <p className="text-sm text-gray-500 font-sans leading-relaxed">
              Thank you for shopping with CastorGlow. Your payment session has cleared, and our lab is packing your pure cold-pressed extracts!
            </p>
          </div>

          <div className="bg-cream-light dark:bg-dark-bg p-4 border border-cream-dark/60 dark:border-dark-border/60 rounded-2xl text-xs text-gray-400 font-medium">
            A confirmation invoice has been sent to your email. You can monitor the preparation and transit progress below.
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/orders"
              className="w-full py-3.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              Trace Order Status <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="w-full py-3.5 border border-cream-dark dark:border-dark-border hover:bg-cream-dark/20 text-gray-700 dark:text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all"
            >
              <ShoppingBag className="w-4 h-4" /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default PaymentSuccess;