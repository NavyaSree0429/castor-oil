import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import SkeletonLoader from "../components/SkeletonLoader";
import { Heart, ShoppingBag } from "lucide-react";

function Wishlist() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await API.get("/wishlist");
      if (res.data.success && res.data.wishlist) {
        setWishlist(res.data.wishlist.products || []);
      } else {
        setWishlist([]);
      }
    } catch (error) {
      console.error("Error loading wishlist items:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }
    fetchWishlist();

    const handleWishlistUpdate = () => {
      fetchWishlist();
    };
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);
    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, [user, authLoading]);

  if (authLoading || (loading && wishlist.length === 0)) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-16">
          <SkeletonLoader count={4} />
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
          My Saved Items
        </h1>

        {wishlist.length === 0 ? (
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-12 rounded-3xl text-center space-y-6">
            <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto text-gray-400 dark:bg-dark-bg">
              <Heart className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-bold text-secondary-dark dark:text-cream">
                Your wishlist is empty
              </p>
              <p className="text-sm text-gray-400">
                Tap the heart on any organic extract to save it for quick lookup.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-block px-8 py-3.5 bg-primary hover:bg-primary-dark text-cream font-bold rounded-2xl shadow-md transition-colors text-sm"
            >
              Explore Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {wishlist.map((product) => (
              <ProductCard key={product._id} product={product} initiallyWishlisted={true} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Wishlist;