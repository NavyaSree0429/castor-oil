import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../context/cartContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SkeletonLoader from "../components/SkeletonLoader";
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, RefreshCw } from "lucide-react";

function Cart() {
  const { cart, loading, totalPrice, updateCartQty, removeFromCart } = useContext(CartContext);
  const navigate = useNavigate();

  const shippingCost = totalPrice >= 50 ? 0 : 5.99;
  const grandTotal = totalPrice + shippingCost;

  if (loading && cart.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-16">
          <SkeletonLoader type="table" count={3} />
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
          Shopping Cart
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-12 rounded-3xl text-center space-y-6">
            <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto text-gray-400 dark:bg-dark-bg">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-bold text-secondary-dark dark:text-cream">
                Your basket is empty
              </p>
              <p className="text-sm text-gray-400">
                You haven't added any pure cold-pressed castor extracts yet.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-block px-8 py-3.5 bg-primary hover:bg-primary-dark text-cream font-bold rounded-2xl shadow-md transition-colors text-sm"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Cart Table List */}
            <div className="flex-1 w-full bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl overflow-hidden shadow-sm p-4 sm:p-6 space-y-4">
              <div className="hidden sm:grid grid-cols-12 gap-4 pb-4 border-b border-cream-dark/35 dark:border-dark-border/30 text-xs font-bold uppercase tracking-wider text-gray-400">
                <div className="col-span-6">Product Details</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              <div className="divide-y divide-cream-dark/35 dark:divide-dark-border/30">
                {cart.map((item) => {
                  const product = item.product;
                  const imgUrl = product.images && product.images.length > 0
                    ? product.images[0]
                    : "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=150&auto=format&fit=crop";

                  return (
                    <div
                      key={item._id || product._id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-5 items-center"
                    >
                      {/* Product details */}
                      <div className="col-span-6 flex gap-4 items-center">
                        <div className="w-16 h-16 rounded-xl overflow-hidden border bg-cream-light border-cream-dark/50 flex-shrink-0">
                          <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="space-y-1">
                          <Link
                            to={`/products/${product._id}`}
                            className="font-bold text-sm text-secondary-dark dark:text-cream hover:text-primary dark:hover:text-accent font-serif line-clamp-1"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-gray-400 capitalize">
                            {product.category?.name || "Extract"}
                          </p>
                          <button
                            onClick={() => removeFromCart(product._id)}
                            className="text-red-500 hover:text-red-600 text-xs flex items-center gap-1 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </div>
                      </div>

                      {/* Price info */}
                      <div className="col-span-2 text-center flex sm:block items-center justify-between text-sm text-gray-600 dark:text-cream-dark font-medium">
                        <span className="sm:hidden text-xs text-gray-400">Price:</span>
                        <span>${product.price?.toFixed(2)}</span>
                      </div>

                      {/* Quantity adjusts */}
                      <div className="col-span-2 text-center flex sm:block items-center justify-between">
                        <span className="sm:hidden text-xs text-gray-400">Quantity:</span>
                        <div className="inline-flex items-center border border-cream-dark dark:border-dark-border rounded-xl bg-cream-light dark:bg-dark-bg">
                          <button
                            onClick={() => updateCartQty(product._id, item.quantity - 1)}
                            className="px-2.5 py-1 hover:bg-cream-dark/20 text-gray-500 font-bold"
                          >
                            -
                          </button>
                          <span className="px-2.5 text-xs font-bold text-secondary-dark dark:text-cream">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(product._id, item.quantity + 1)}
                            className="px-2.5 py-1 hover:bg-cream-dark/20 text-gray-500 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Item Total */}
                      <div className="col-span-2 text-right flex sm:block items-center justify-between font-serif font-extrabold text-secondary dark:text-accent">
                        <span className="sm:hidden text-xs text-gray-400">Subtotal:</span>
                        <span>${(product.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Summary Panel */}
            <div className="w-full lg:w-96 space-y-6 flex-shrink-0">
              <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
                <h3 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream pb-3 border-b border-cream-dark/35 dark:border-dark-border/30">
                  Order Summary
                </h3>

                <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-secondary-dark dark:text-cream">
                      ${totalPrice.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Shipping</span>
                    <span className="font-semibold text-secondary-dark dark:text-cream">
                      {shippingCost === 0 ? (
                        <span className="text-green-600 uppercase font-bold text-xs">Free</span>
                      ) : (
                        `$${shippingCost.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {shippingCost > 0 && (
                    <div className="p-3 bg-cream dark:bg-dark-bg text-[10px] text-gray-400 rounded-xl leading-relaxed">
                      Add <strong className="text-primary">${(50 - totalPrice).toFixed(2)}</strong> more to unlock Free Delivery!
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-cream-dark/35 dark:border-dark-border/30 flex justify-between items-baseline">
                  <span className="text-base font-bold text-secondary-dark dark:text-cream">
                    Grand Total
                  </span>
                  <span className="font-serif font-extrabold text-2xl text-primary dark:text-accent">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => navigate("/checkout")}
                  className="w-full py-4 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-colors mt-2"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Guarantees Box */}
              <div className="bg-cream-light dark:bg-dark-card border border-cream-dark/50 dark:border-dark-border/50 p-5 rounded-3xl text-xs space-y-3 text-gray-400 leading-relaxed font-sans">
                <div className="flex gap-2.5 items-start">
                  <ShieldCheck className="w-4.5 h-4.5 text-primary flex-shrink-0" />
                  <div>
                    <strong className="text-secondary-dark dark:text-cream block mb-0.5">Secure Payments</strong>
                    128-bit SSL encrypted credit card transactions handled directly via Stripe.
                  </div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <RefreshCw className="w-4.5 h-4.5 text-primary flex-shrink-0" />
                  <div>
                    <strong className="text-secondary-dark dark:text-cream block mb-0.5">Satisfaction Guarantee</strong>
                    Return any clean extract container within 15 days if not completely satisfied.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Cart;