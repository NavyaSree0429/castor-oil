import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import { CartContext } from "../context/cartContext";
import API from "../api/axios";
import { toast } from "react-toastify";
import { Heart, ShoppingCart, Eye, Star, X, Check } from "lucide-react";

function ProductCard({ product, initiallyWishlisted = false }) {
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [isWishlisted, setIsWishlisted] = useState(initiallyWishlisted);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const checkWishlist = async () => {
      if (!user) return;
      try {
        const res = await API.get("/wishlist");
        if (res.data.success && res.data.wishlist) {
          const exists = res.data.wishlist.products.some(
            (p) => p._id === product._id
          );
          setIsWishlisted(exists);
        }
      } catch (err) {
        console.error("Wishlist check error:", err);
      }
    };
    if (!initiallyWishlisted) {
      checkWishlist();
    }
  }, [user, product._id, initiallyWishlisted]);

  const handleCartAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.warning("Please login to add items to cart!");
      navigate("/login");
      return;
    }

    setLoading(true);
    const res = await addToCart(product._id, 1);
    setLoading(false);

    if (res.success) {
      toast.success(`${product.name} added to cart!`);
    } else {
      toast.error(res.message || "Failed to add product.");
    }
  };

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.warning("Please login to manage your wishlist!");
      navigate("/login");
      return;
    }

    try {
      if (isWishlisted) {
        const res = await API.delete(`/wishlist/remove/${product._id}`);
        if (res.data.success) {
          setIsWishlisted(false);
          toast.success("Removed from wishlist");
          window.dispatchEvent(new Event("wishlistUpdated"));
        } else {
          toast.error(res.data.message || "Could not remove product");
        }
      } else {
        const res = await API.post("/wishlist/add", { productId: product._id });
        if (res.data.success) {
          setIsWishlisted(true);
          toast.success("Added to wishlist");
          window.dispatchEvent(new Event("wishlistUpdated"));
        } else {
          toast.error(res.data.message || "Could not add product");
        }
      }
    } catch (error) {
      console.error("Wishlist toggle error:", error);
      toast.error("Error managing wishlist");
    }
  };

  const handleQuickViewAdd = async () => {
    if (!user) {
      toast.warning("Please login to add items to cart!");
      navigate("/login");
      return;
    }
    setLoading(true);
    const res = await addToCart(product._id, quantity);
    setLoading(false);
    if (res.success) {
      toast.success(`${product.name} (${quantity}) added to cart!`);
      setIsQuickViewOpen(false);
    } else {
      toast.error(res.message);
    }
  };

  // Safe image display helper
  const imgUrl = product.images && product.images.length > 0
    ? product.images[0]
    : "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=300&auto=format&fit=crop";

  return (
    <>
      <div className="group bg-white dark:bg-dark-card border border-cream-dark/60 dark:border-dark-border/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full relative">
        {/* Wishlist Button Overlay */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center border shadow-sm transition-all duration-200 ${
            isWishlisted
              ? "bg-red-500 border-red-500 text-white hover:bg-red-600"
              : "bg-white dark:bg-dark-card border-cream-dark dark:border-dark-border text-gray-400 hover:text-red-500 hover:scale-105"
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Product Image Link */}
        <Link to={`/products/${product._id}`} className="relative block overflow-hidden aspect-square bg-cream-light dark:bg-dark-bg">
          <img
            src={imgUrl}
            alt={product.name}
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-550 ease-out"
            loading="lazy"
          />
          {/* Quick Actions Hover Overlay */}
          <div className="absolute inset-0 bg-secondary-dark/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsQuickViewOpen(true);
              }}
              className="w-10 h-10 rounded-full bg-cream-light text-secondary-dark hover:bg-primary hover:text-cream flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110"
              title="Quick View"
            >
              <Eye className="w-5 h-5" />
            </button>
            <button
              onClick={handleCartAdd}
              disabled={loading || product.stock === 0}
              className="w-10 h-10 rounded-full bg-cream-light text-secondary-dark hover:bg-primary hover:text-cream disabled:bg-gray-200 disabled:text-gray-400 flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110"
              title="Add to Cart"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        </Link>

        {/* Card Content */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            {/* Category / Star Ratings */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-accent uppercase tracking-wider font-semibold">
                {product.category?.name || "Extracts"}
              </span>
              <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{product.rating?.toFixed(1) || "5.0"}</span>
              </div>
            </div>

            {/* Title */}
            <Link
              to={`/products/${product._id}`}
              className="block hover:text-primary dark:hover:text-accent transition-colors"
            >
              <h3 className="font-serif font-bold text-base text-secondary-dark dark:text-cream line-clamp-1">
                {product.name}
              </h3>
            </Link>

            {/* Description Summary */}
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Pricing & Add Trigger */}
          <div className="flex items-center justify-between pt-2 border-t border-cream-dark/35 dark:border-dark-border/30">
            <div>
              <p className="text-xs text-gray-400">Pure Extract</p>
              <p className="font-serif font-extrabold text-lg text-secondary dark:text-accent">
                ${product.price?.toFixed(2)}
              </p>
            </div>

            {product.stock === 0 ? (
              <span className="text-xs font-semibold px-2.5 py-1 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-lg">
                Out of Stock
              </span>
            ) : (
              <button
                onClick={handleCartAdd}
                disabled={loading}
                className="w-10 h-10 bg-primary hover:bg-primary-dark text-cream rounded-xl flex items-center justify-center transition-colors shadow-sm"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      {isQuickViewOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-secondary-dark/65 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row gap-6 animate-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setIsQuickViewOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-cream-dark/30 dark:hover:bg-dark-border text-gray-400 hover:text-gray-600 dark:hover:text-cream transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Product Image */}
            <div className="md:w-1/2 rounded-2xl overflow-hidden aspect-square bg-cream-light dark:bg-dark-bg border border-cream-dark/50 dark:border-dark-border/40 flex-shrink-0">
              <img
                src={imgUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Details */}
            <div className="md:w-1/2 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <span className="text-xs uppercase tracking-widest text-accent font-bold">
                  {product.category?.name || "Organic Extract"}
                </span>
                <h3 className="font-serif font-extrabold text-2xl text-secondary-dark dark:text-cream leading-tight">
                  {product.name}
                </h3>
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(product.rating || 5)
                            ? "fill-current text-amber-500"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">
                    ({product.reviewsCount || 0} reviews)
                  </span>
                </div>
                <p className="font-serif font-extrabold text-2xl text-secondary dark:text-accent">
                  ${product.price?.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-sans max-h-32 overflow-y-auto pr-1">
                  {product.description}
                </p>
              </div>

              {/* Quick View Add Section */}
              <div className="space-y-3 pt-3 border-t border-cream-dark/40 dark:border-dark-border/40">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">Availability:</span>
                  {product.stock > 0 ? (
                    <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> In Stock ({product.stock})
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-red-600">Out of Stock</span>
                  )}
                </div>

                {product.stock > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-cream-dark dark:border-dark-border rounded-xl">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-3 py-1.5 hover:bg-cream-dark/30 dark:hover:bg-dark-border text-gray-500 font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 text-sm font-bold text-secondary-dark dark:text-cream">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                        className="px-3 py-1.5 hover:bg-cream-dark/30 dark:hover:bg-dark-border text-gray-500 font-bold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={handleQuickViewAdd}
                      disabled={loading}
                      className="flex-1 py-2.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4" /> Add to Cart
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProductCard;