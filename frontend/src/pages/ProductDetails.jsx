import { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/authContext";
import { CartContext } from "../context/cartContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import SkeletonLoader from "../components/SkeletonLoader";
import { toast } from "react-toastify";
import { Star, Heart, ShoppingCart, Shield, Truck, RefreshCw, Send, Check, FileText, QrCode } from "lucide-react";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, t, language } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  // Interaction State
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);

  const fetchProductAndReviews = async () => {
    setLoading(true);
    try {
      const [prodRes, revRes] = await Promise.all([
        API.get(`/products/${id}`),
        API.get(`/reviews/${id}`),
      ]);

      if (prodRes.data.success) {
        const prod = prodRes.data.product;
        setProduct(prod);
        if (prod.images && prod.images.length > 0) {
          setActiveImage(prod.images[0]);
        } else {
          setActiveImage("https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=600&auto=format&fit=crop");
        }

        // Save to Recently Viewed in LocalStorage
        const savedRV = localStorage.getItem("recentlyViewed");
        let rvIds = savedRV ? JSON.parse(savedRV) : [];
        rvIds = rvIds.filter((x) => x !== id);
        rvIds.unshift(id);
        localStorage.setItem("recentlyViewed", JSON.stringify(rvIds.slice(0, 4)));

        // Fetch other products for related and recently viewed details
        const relRes = await API.get("/products");
        if (relRes.data.success) {
          const list = relRes.data.products || [];
          
          const filteredRelated = list.filter(
            (item) => item.category?._id === prod.category?._id && item._id !== prod._id
          );
          setRelatedProducts(filteredRelated.slice(0, 4));

          const savedList = localStorage.getItem("recentlyViewed");
          if (savedList) {
            const currentRVIds = JSON.parse(savedList);
            const filteredRV = list.filter((item) => currentRVIds.includes(item._id) && item._id !== prod._id);
            setRecentlyViewed(filteredRV.slice(0, 4));
          }
        }
      }

      if (revRes.data.success) {
        setReviews(revRes.data.reviews || []);
      }

      if (user) {
        const wishRes = await API.get("/wishlist");
        if (wishRes.data.success && wishRes.data.wishlist) {
          const exists = wishRes.data.wishlist.products.some((p) => p._id === id);
          setIsWishlisted(exists);
        }
      }
    } catch (error) {
      console.error("Error loading product details:", error);
      toast.error("Failed to load product details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductAndReviews();
    window.scrollTo(0, 0);
  }, [id, user]);

  const handleCartAdd = async () => {
    if (!user) {
      toast.warning("Please sign in to add items to your cart!");
      navigate("/login");
      return;
    }

    setCartLoading(true);
    const res = await addToCart(product._id, quantity);
    setCartLoading(false);

    if (res.success) {
      toast.success(`${product.name} (${quantity}) added to cart!`);
    } else {
      toast.error(res.message);
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.warning("Please sign in to purchase!");
      navigate("/login");
      return;
    }

    setCartLoading(true);
    try {
      const res = await API.post("/orders/buy-now", { productId: id, quantity });
      if (res.data.success && res.data.url) {
        toast.info("Redirecting secure lab checkout...");
        window.location.href = res.data.url;
      }
    } catch (err) {
      console.error("Buy now checkout redirect error:", err);
      toast.error(err.response?.data?.message || "Failed to checkout product.");
    } finally {
      setCartLoading(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.warning("Please sign in to manage your wishlist!");
      navigate("/login");
      return;
    }

    try {
      if (isWishlisted) {
        const res = await API.delete(`/wishlist/remove/${id}`);
        if (res.data.success) {
          setIsWishlisted(false);
          toast.success("Removed from wishlist");
          window.dispatchEvent(new Event("wishlistUpdated"));
        }
      } else {
        const res = await API.post("/wishlist/add", { productId: id });
        if (res.data.success) {
          setIsWishlisted(true);
          toast.success("Added to wishlist");
          window.dispatchEvent(new Event("wishlistUpdated"));
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating wishlist");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning("Please sign in to submit a product review!");
      navigate("/login");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please write a comment first!");
      return;
    }

    setReviewSubmitLoading(true);
    try {
      const res = await API.post("/reviews/add", {
        productId: id,
        rating,
        comment: comment.trim(),
      });

      if (res.data.success) {
        toast.success("Review submitted successfully!");
        setComment("");
        setRating(5);
        const prodRes = await API.get(`/products/${id}`);
        const revRes = await API.get(`/reviews/${id}`);
        if (prodRes.data.success) setProduct(prodRes.data.product);
        if (revRes.data.success) setReviews(revRes.data.reviews || []);
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error.response?.data?.message || "Failed to submit review.");
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  const ratingDistribution = [0, 0, 0, 0, 0];
  reviews.forEach((r) => {
    const starIdx = Math.max(1, Math.min(5, Math.round(r.rating))) - 1;
    ratingDistribution[starIdx]++;
  });

  const ratingPercentage = ratingDistribution.map((cnt) =>
    reviews.length > 0 ? (cnt / reviews.length) * 100 : 0
  );

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-16">
          <SkeletonLoader type="list" count={1} />
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
          <p className="text-gray-400 font-medium">Requested product could not be found.</p>
          <Link to="/products" className="px-6 py-2.5 bg-primary text-cream font-bold rounded-xl text-sm">
            Back to Catalog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const images = product.images && product.images.length > 0 ? product.images : [activeImage];

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Product Details Section */}
        <div className="flex flex-col lg:flex-row gap-12 bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 sm:p-8 rounded-3xl shadow-sm mb-16">
          
          {/* Images Section */}
          <div className="lg:w-1/2 space-y-4">
            <div className="rounded-2xl overflow-hidden aspect-square border border-cream-dark/40 dark:border-dark-border/40 bg-cream-light dark:bg-dark-bg flex items-center justify-center max-h-[450px]">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto py-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 bg-cream-light flex-shrink-0 transition-all ${
                      activeImage === img ? "border-primary" : "border-cream-dark hover:border-gray-400"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Details Section */}
          <div className="lg:w-1/2 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-accent font-extrabold">
                  {product.category?.name || "Organic Extract"}
                </span>
                <button
                  onClick={handleWishlistToggle}
                  className={`w-9 h-9 border rounded-full flex items-center justify-center transition-all ${
                    isWishlisted
                      ? "bg-red-500 border-red-500 text-white"
                      : "bg-cream-light border-cream-dark text-gray-400 hover:text-red-500 dark:bg-dark-bg dark:border-dark-border"
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              <h1 className="font-serif font-extrabold text-3xl sm:text-4xl text-secondary-dark dark:text-cream leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4.5 h-4.5 ${
                        i < Math.round(product.rating || 5)
                          ? "fill-current text-amber-500"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-400 font-semibold font-sans">
                  ({reviews.length} Customer Reviews)
                </span>
              </div>

              <div className="font-serif font-extrabold text-3xl text-secondary dark:text-accent">
                ${product.price?.toFixed(2)}
              </div>

              <p className="text-sm text-gray-650 dark:text-gray-400 leading-relaxed font-sans pt-2 border-t border-cream-dark/20">
                {product.description}
              </p>
            </div>

            {/* Logistics details */}
            <div className="grid grid-cols-3 gap-3 border-y border-cream-dark/40 dark:border-dark-border/40 py-4 text-[10px] sm:text-xs text-gray-400 font-semibold uppercase tracking-wider font-sans">
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Shield className="w-5 h-5 text-accent" />
                <span>Hexane Free</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center border-x border-cream-dark/40 dark:border-dark-border/40">
                <Truck className="w-5 h-5 text-accent" />
                <span>Free Shipping</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <RefreshCw className="w-5 h-5 text-accent" />
                <span>15-Day Return</span>
              </div>
            </div>

            {/* Actions Panel */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">Stock Availability:</span>
                {product.stock > 0 ? (
                  <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                    <Check className="w-4 h-4" /> In Stock ({product.stock} extract bottles)
                  </span>
                ) : (
                  <span className="text-xs font-bold text-red-600">Dispatched / Out of stock</span>
                )}
              </div>

              {product.stock > 0 && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <div className="flex items-center justify-between border border-cream-dark dark:border-dark-border rounded-2xl bg-cream-light dark:bg-dark-bg h-14">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-4 hover:bg-cream-dark/20 text-gray-500 font-bold h-full"
                    >
                      -
                    </button>
                    <span className="px-4 font-bold text-sm text-secondary-dark dark:text-cream">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="px-4 hover:bg-cream-dark/20 text-gray-500 font-bold h-full"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex-grow flex gap-3 h-14">
                    <button
                      onClick={handleCartAdd}
                      disabled={cartLoading}
                      className="flex-1 bg-white border border-primary hover:bg-primary/5 text-primary font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <ShoppingCart className="w-5 h-5" /> Add to Cart
                    </button>
                    <button
                      onClick={handleBuyNow}
                      disabled={cartLoading}
                      className="flex-1 bg-primary hover:bg-primary-dark text-cream font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Castor Oil Specific Information & Smart Features */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16 font-sans">
          {/* Specifications */}
          <div className="lg:col-span-2 bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
            <h2 className="text-xl font-serif font-extrabold text-secondary-dark dark:text-cream pb-3 border-b border-cream-dark/20 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> Technical Specifications
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">{t("purity")}</span>
                <span className="font-bold text-secondary dark:text-cream">{product.purityPercentage || 100}% Pure</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">{t("extraction")}</span>
                <span className="font-bold text-secondary dark:text-cream">{product.extractionMethod || "Cold Pressed"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">{t("shelfLife")}</span>
                <span className="font-bold text-secondary dark:text-cream">{product.shelfLife || "24 Months"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">{t("batch")}</span>
                <span className="font-bold font-mono text-secondary dark:text-cream">{product.batchNumber || "CG-CAST-042"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">{t("mfgDate")}</span>
                <span className="font-bold text-secondary dark:text-cream">
                  {product.manufacturingDate ? new Date(product.manufacturingDate).toLocaleDateString() : "Jun 2026"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">{t("expDate")}</span>
                <span className="font-bold text-secondary dark:text-cream">
                  {product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : "Jun 2028"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">SKU Number</span>
                <span className="font-bold font-mono text-secondary dark:text-cream">{product.sku || "CG-OIL-500ML"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-cream-dark/10">
                <span className="text-gray-400 font-medium">Barcode</span>
                <span className="font-bold font-mono text-secondary dark:text-cream">{product.barcode || "8901234567890"}</span>
              </div>
            </div>

            {/* Usage Instructions & Precautions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="space-y-1.5">
                <h4 className="text-xs uppercase tracking-wider font-bold text-gray-450">{t("instructions")}</h4>
                <p className="text-xs text-gray-500 leading-relaxed bg-cream-light/30 dark:bg-dark-bg p-3 rounded-2xl border border-cream-dark/10 dark:border-dark-border/40">
                  {product.usageInstructions || "Gently massage a few drops into the hair, skin or scalp daily. For agriculture usage, dilute seed cake mix with soil at 1:10 ratio."}
                </p>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-xs uppercase tracking-wider font-bold text-red-500/80">{t("precautions")}</h4>
                <p className="text-xs text-red-700/80 dark:text-red-400 bg-red-50/40 dark:bg-red-950/10 p-3 rounded-2xl border border-red-200/30 dark:border-red-900/10 leading-relaxed">
                  {product.safetyPrecautions || "For external topical use only. Avoid contact with eyes. Perform a patch test before first use. Keep out of reach of children."}
                </p>
              </div>
            </div>
          </div>

          {/* Certificates, Lab Reports & QR / Socials */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h2 className="text-xl font-serif font-extrabold text-secondary-dark dark:text-cream pb-3 border-b border-cream-dark/20 flex items-center gap-2">
                Verification & Badges
              </h2>
              {/* Certificates */}
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-gray-400 block mb-2">Industry Certificates</span>
                <div className="flex flex-wrap gap-2">
                  {(product.certificates && product.certificates.length > 0 ? product.certificates : ["Organic Certified", "ISO 9001", "GMP Quality"]).map((cert, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 border border-green-200/50 text-[10px] font-bold rounded-xl uppercase tracking-wider">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>

              {/* Lab test report URL */}
              <div className="pt-2">
                <span className="text-xs uppercase tracking-wider font-bold text-gray-400 block mb-2">{t("labReport")}</span>
                <a
                  href={product.labReportUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-cream hover:bg-cream-dark dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-secondary dark:text-cream rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4 text-primary" /> View GC-MS Lab Test Report (PDF)
                </a>
              </div>
            </div>

            {/* Smart QR & Share */}
            <div className="pt-4 border-t border-cream-dark/20 flex items-center justify-between gap-4 font-sans">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-450 block">Scan to Verify Purity</span>
                <button 
                  onClick={() => toast.info("QR Code matches batch " + (product.batchNumber || "CG-CAST-042"))}
                  className="text-xs font-bold text-primary dark:text-accent hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Show Product QR Code <QrCode className="w-4.5 h-4.5" />
                </button>
              </div>
              <div className="space-y-1 text-right">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-450 block">Recommend Oil</span>
                <button
                  onClick={() => {
                    const shareText = `Check out this 100% pure Castor Oil: ${product.name} at CastorGlow!`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + window.location.href)}`, "_blank");
                  }}
                  className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-cream text-[10px] font-bold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                >
                  Share to WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16">
          {/* Review Charts Summary */}
          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Ratings Summary
            </h2>
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl space-y-4">
              <div className="text-center space-y-1">
                <p className="text-5xl font-serif font-extrabold text-secondary dark:text-accent">
                  {product.rating?.toFixed(1) || "5.0"}
                </p>
                <div className="flex justify-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.round(product.rating || 5)
                          ? "fill-current text-amber-500"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400">Based on {reviews.length} reviews</p>
              </div>

              {/* Progress bars */}
              <div className="space-y-2 pt-2 border-t border-cream-dark/20">
                {[5, 4, 3, 2, 1].map((stars) => (
                  <div key={stars} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-gray-400 font-bold">{stars}</span>
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                    <div className="flex-1 h-2 bg-cream-dark dark:bg-dark-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500"
                        style={{ width: `${ratingPercentage[stars - 1]}%` }}
                      ></div>
                    </div>
                    <span className="w-8 text-right text-gray-400 font-semibold font-mono">
                      {Math.round(ratingPercentage[stars - 1])}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Review Form */}
            {user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl space-y-4"
              >
                <h3 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                  Write a Review
                </h3>
                
                <div className="space-y-1.5">
                  <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">
                    Rating
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        className="text-amber-500 focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            num <= rating ? "fill-current" : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">
                    Review Details
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your extraction performance..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm p-3 rounded-2xl focus:outline-none text-gray-700 dark:text-cream placeholder-gray-400 leading-relaxed font-sans"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitLoading}
                  className="w-full py-2.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <Send className="w-4 h-4" /> Submit Review
                </button>
              </form>
            ) : (
              <div className="bg-cream-light dark:bg-dark-card border border-cream-dark/50 p-6 rounded-3xl text-center space-y-3">
                <p className="text-sm text-gray-550">Please sign in to write a product review.</p>
                <Link
                  to="/login"
                  className="inline-block px-5 py-2 bg-primary text-cream text-xs font-bold rounded-full shadow-sm"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* User Reviews List */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Product Feedback
            </h2>

            {reviews.length === 0 ? (
              <div className="bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border p-12 rounded-3xl text-center text-sm text-gray-400">
                No reviews yet for this cold-pressed extract. Be the first to try it and share your results!
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-5 rounded-3xl shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-secondary-dark dark:text-cream">
                          {rev.user?.name || "Verified Customer"}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-0.5 text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? "fill-current" : "text-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-650 dark:text-gray-300 leading-relaxed font-sans">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6 mb-12">
            <h2 className="text-2xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              {t("relatedProducts")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* Recently Viewed Products */}
        {recentlyViewed.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewed.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default ProductDetails;