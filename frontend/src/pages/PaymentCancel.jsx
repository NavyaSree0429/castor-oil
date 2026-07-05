import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { XCircle, ShoppingBag, ArrowRight } from "lucide-react";

function PaymentCancel() {
  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <div className="flex-grow flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border p-8 rounded-3xl shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
          
          <div className="w-20 h-20 bg-red-50 dark:bg-red-950/20 text-red-650 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <XCircle className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold font-serif dark:text-cream">Checkout Aborted</h1>
            <p className="text-sm text-gray-500 font-sans leading-relaxed">
              Your Stripe session has been cancelled, and no transaction took place. Your organic items are safe in your shopping basket.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/cart"
              className="w-full py-3.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              Return to Shopping Cart <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="w-full py-3.5 border border-cream-dark dark:border-dark-border hover:bg-cream-dark/20 text-gray-700 dark:text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all"
            >
              <ShoppingBag className="w-4 h-4" /> Continue Catalog Browsing
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default PaymentCancel;