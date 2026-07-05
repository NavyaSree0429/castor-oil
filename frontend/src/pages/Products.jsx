import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import SkeletonLoader from "../components/SkeletonLoader";
import { SlidersHorizontal, Search, RotateCcw } from "lucide-react";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [maxPrice, setMaxPrice] = useState(1000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("default");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "all");
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        API.get("/products"),
        API.get("/categories"),
      ]);

      if (prodRes.data.success) {
        setProducts(prodRes.data.products || []);
      }
      if (catRes.data.success) {
        setCategories(catRes.data.categories || []);
      }
    } catch (error) {
      console.error("Error loading products catalogue data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Load recently viewed products
  useEffect(() => {
    if (products.length > 0) {
      const saved = localStorage.getItem("recentlyViewed");
      if (saved) {
        const ids = JSON.parse(saved);
        const list = products.filter((p) => ids.includes(p._id));
        setRecentlyViewed(list.slice(0, 4));
      }
    }
  }, [products]);

  // Filter & Sort Logic
  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      selectedCategory === "all" ||
      product.category?._id === selectedCategory ||
      product.category?.name?.toLowerCase() === selectedCategory.toLowerCase();

    const searchMatch =
      !searchQuery.trim() ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const priceMatch = (product.price || 0) <= maxPrice;
    const stockMatch = !inStockOnly || product.stock > 0;
    const ratingMatch = !minRating || (product.rating || 5) >= minRating;

    return categoryMatch && searchMatch && priceMatch && stockMatch && ratingMatch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === "best-selling") return (b.sold || 0) - (a.sold || 0);
    return 0;
  });

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setMaxPrice(1000);
    setInStockOnly(false);
    setMinRating(0);
    setSortBy("default");
    setSearchParams({});
  };

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    if (catId === "all") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", catId);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Organic Catalog
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-sans mt-1">
              Showing {sortedProducts.length} premium cold-pressed extracts
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Search Box */}
            <div className="relative flex-1 md:flex-initial">
              <input
                type="text"
                placeholder="Filter catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full md:w-60 pl-10 pr-4 py-2 bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-sm rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream"
              />
              <Search className="w-4.5 h-4.5 absolute left-3 top-2.5 text-gray-400" />
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden p-2.5 bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-xl text-gray-600 dark:text-cream"
              aria-label="Toggle filters"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block w-64 space-y-6 flex-shrink-0">
            <div className="bg-white dark:bg-dark-card border border-cream-dark/60 dark:border-dark-border/60 p-6 rounded-3xl space-y-6">
              
              {/* Category Filter */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-secondary dark:text-accent font-serif mb-3">
                  Categories
                </h3>
                <div className="flex flex-col space-y-2 font-sans">
                  <button
                    onClick={() => handleCategorySelect("all")}
                    className={`text-left text-sm py-1.5 px-3 rounded-lg transition-colors font-medium ${
                      selectedCategory === "all"
                        ? "bg-primary/10 text-primary dark:text-accent font-semibold"
                        : "text-gray-600 dark:text-gray-400 hover:bg-cream-dark/20 dark:hover:bg-dark-bg"
                    }`}
                  >
                    All Extracts
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => handleCategorySelect(cat._id)}
                      className={`text-left text-sm py-1.5 px-3 rounded-lg transition-colors font-medium ${
                        selectedCategory === cat._id
                          ? "bg-primary/10 text-primary dark:text-accent font-semibold"
                          : "text-gray-600 dark:text-gray-400 hover:bg-cream-dark/20 dark:hover:bg-dark-bg"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-secondary dark:text-accent font-serif">
                    Max Price
                  </h3>
                  <span className="text-xs font-bold text-primary dark:text-accent font-mono">
                    ${maxPrice}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-cream-dark dark:bg-dark-border rounded-lg appearance-none cursor-pointer accent-primary dark:accent-accent"
                />
              </div>

              {/* Stock Availability */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-secondary dark:text-accent font-serif mb-3">
                  Availability
                </h3>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-500 font-sans uppercase">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded text-primary focus:ring-primary border-cream-dark cursor-pointer"
                  />
                  <span>Exclude Out of Stock</span>
                </label>
              </div>

              {/* Rating Filter */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-secondary dark:text-accent font-serif mb-3">
                  Minimum Rating
                </h3>
                <div className="flex flex-col space-y-1 font-sans">
                  {[4, 3, 2].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                      className={`flex items-center gap-1.5 text-left text-xs py-1.5 px-2.5 rounded-lg transition-colors font-medium ${
                        minRating === stars
                          ? "bg-primary/10 text-primary dark:text-accent font-semibold"
                          : "text-gray-600 dark:text-gray-400 hover:bg-cream-dark/20 dark:hover:bg-dark-bg"
                      }`}
                    >
                      <span className="text-amber-500 font-serif text-sm">
                        {"★".repeat(stars) + "☆".repeat(5 - stars)}
                      </span>
                      <span>& Up</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Filter */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-secondary dark:text-accent font-serif mb-3">
                  Sort By
                </h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border py-2 px-3 text-sm rounded-xl text-gray-700 dark:text-cream focus:outline-none cursor-pointer"
                >
                  <option value="default">Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="best-selling">Best Selling</option>
                </select>
              </div>

              {/* Reset Button */}
              <button
                onClick={handleResetFilters}
                className="w-full py-2.5 border border-dashed border-cream-dark dark:border-dark-border hover:bg-red-50 dark:hover:bg-red-950/10 text-red-500 hover:text-red-600 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
              </button>
            </div>
          </aside>

          {/* Mobile Filters Drawer Overlay */}
          {showMobileFilters && (
            <div className="fixed inset-0 z-50 lg:hidden bg-secondary-dark/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
              <div className="w-80 bg-white dark:bg-dark-card h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250">
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-cream-dark dark:border-dark-border">
                    <h2 className="font-serif font-extrabold text-lg text-secondary-dark dark:text-cream">
                      Filters
                    </h2>
                    <button
                      onClick={() => setShowMobileFilters(false)}
                      className="text-xs text-gray-400 font-bold hover:text-gray-600"
                    >
                      Close
                    </button>
                  </div>

                  {/* Categories */}
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent mb-3 font-serif">
                      Categories
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleCategorySelect("all")}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-semibold ${
                          selectedCategory === "all"
                            ? "bg-primary border-primary text-cream"
                            : "bg-cream-light dark:bg-dark-bg border-cream-dark dark:border-dark-border text-gray-500"
                        }`}
                      >
                        All
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat._id}
                          onClick={() => handleCategorySelect(cat._id)}
                          className={`text-xs px-3 py-1.5 rounded-lg border font-semibold ${
                            selectedCategory === cat._id
                              ? "bg-primary border-primary text-cream"
                              : "bg-cream-light dark:bg-dark-bg border-cream-dark dark:border-dark-border text-gray-500"
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Max Price */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif">
                        Max Price
                      </h3>
                      <span className="text-sm font-bold text-primary dark:text-accent font-mono">
                        ${maxPrice}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="1000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full h-1.5 bg-cream-dark dark:bg-dark-border rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  {/* Stock Availability for Mobile */}
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif mb-3">
                      Availability
                    </h3>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-500 font-sans uppercase">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="rounded text-primary focus:ring-primary border-cream-dark cursor-pointer"
                      />
                      <span>Exclude Out of Stock</span>
                    </label>
                  </div>

                  {/* Rating for Mobile */}
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif mb-3">
                      Minimum Rating
                    </h3>
                    <div className="flex gap-2">
                      {[4, 3, 2].map((stars) => (
                        <button
                          key={stars}
                          onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                          className={`px-3 py-1.5 border rounded-lg text-xs font-bold ${
                            minRating === stars
                              ? "bg-primary border-primary text-cream"
                              : "bg-cream-light dark:bg-dark-bg border-cream-dark text-gray-550"
                          }`}
                        >
                          {stars}★ & Up
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif mb-3">
                      Sort By
                    </h3>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border py-2 px-3 text-sm rounded-xl focus:outline-none"
                    >
                      <option value="default">Default</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Top Rated</option>
                      <option value="newest">Newest Arrivals</option>
                      <option value="best-selling">Best Selling</option>
                    </select>
                  </div>
                </div>

                <div className="pt-6 border-t border-cream-dark dark:border-dark-border flex gap-4">
                  <button
                    onClick={() => {
                      handleResetFilters();
                      setShowMobileFilters(false);
                    }}
                    className="flex-1 py-2.5 border border-cream-dark text-gray-500 text-xs font-bold rounded-xl"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="flex-1 py-2.5 bg-primary text-cream text-xs font-bold rounded-xl"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1 space-y-12">
            {loading ? (
              <SkeletonLoader count={6} />
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border p-12 rounded-3xl text-center space-y-4">
                <p className="text-gray-400 text-sm font-sans">
                  We found no organic products matching your specific filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2 bg-primary hover:bg-primary-dark text-cream text-xs font-bold rounded-full transition-all"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}

            {/* Recently Viewed Products */}
            {recentlyViewed.length > 0 && (
              <div className="pt-10 border-t border-cream-dark/35 dark:border-dark-border/20 space-y-6">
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
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Products;