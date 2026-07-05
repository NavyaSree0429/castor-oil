import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import SkeletonLoader from "../components/SkeletonLoader";
import {
  Leaf,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  ChevronDown,
  ArrowRight,
} from "lucide-react";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBenefit, setActiveBenefit] = useState("hair");
  const [activeFaq, setActiveFaq] = useState(null);

  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      if (res.data.success) {
        setProducts(res.data.products || []);
      }
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  const benefits = {
    hair: {
      title: "Nourish & Grow",
      subtitle: "Follicle Revitalization",
      description:
        "Castor oil's rich ricinoleic acid content boosts circulation in the scalp, feeding hair roots and promoting thick, robust growth. It locks in moisture, sealing the hair shaft to reduce splitting and breakage.",
      points: [
        "Stimulates dormant hair follicles",
        "Deeply conditions and details locks",
        "Coats shafts to prevent heat damage",
      ],
      image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=400&auto=format&fit=crop",
    },
    skin: {
      title: "Hydrate & Glow",
      subtitle: "Dermal Barrier Support",
      description:
        "A natural humectant that draws moisture deep into the skin's layers. Its antibacterial and anti-inflammatory properties soothe irritated patches, acne flares, and dry scaling.",
      points: [
        "Retains hydration for 24-hour glow",
        "Reduces look of fine lines and scars",
        "Soothes sunburns and eczema spots",
      ],
      image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=400&auto=format&fit=crop",
    },
    lash: {
      title: "Define & Lengthen",
      subtitle: "Lash & Brow Enhancement",
      description:
        "Nourishes thin, fragile lashes and patchy eyebrows at the root. Regular evening application builds dense, glossy fibers for a fuller natural frame without chemicals.",
      points: [
        "Strengthens lashes against mascara damage",
        "Fills in sparse areas in eyebrows",
        "Convenient precise applicator friendly",
      ],
      image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=400&auto=format&fit=crop",
    },
  };

  const faqs = [
    {
      q: "What is cold-pressed extraction?",
      a: "Cold-pressing extracts oil from castor seeds without using high heat or chemical solvents. This preserves all the bio-active nutrients, minerals, and fatty acids (especially ricinoleic acid) in their purest state.",
    },
    {
      q: "Can I apply CastorGlow oils directly to my face?",
      a: "Yes, our oils are 100% organic and hexane-free. Since castor oil is highly concentrated, we recommend mixing a few drops with a lighter carrier oil (like jojoba or sweet almond) for facial applications, or using it as a spot treatment.",
    },
    {
      q: "How fast will I see results for hair growth?",
      a: "Most customers note enhanced scalp hydration and shinier hair within 2-3 weeks. Consistent application 2-3 times weekly for 2 months is typically needed to see noticeability in thickness and growth.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-cream-light via-cream to-cream-dark dark:from-dark-bg dark:via-dark-card dark:to-dark-bg">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 relative z-10">
          <div className="lg:w-1/2 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 text-primary dark:text-accent rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4.5 h-4.5" /> 100% Pure Organic Extracts
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-secondary-dark dark:text-cream leading-tight">
              Revitalize Your Hair <br />
              <span className="text-primary dark:text-accent font-normal italic">And Glow Naturally</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 font-sans leading-relaxed max-w-xl mx-auto lg:mx-0">
              Cold-pressed under strict laboratory control, our hexane-free castor oils deliver rich nourishment to your hair follicles, scalp, and skin barrier. Experience clean beauty.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/products"
                className="w-full sm:w-auto px-8 py-3.5 bg-primary hover:bg-primary-dark text-cream font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 text-sm"
              >
                Explore Products <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto px-8 py-3.5 border border-cream-dark dark:border-dark-border bg-white dark:bg-dark-card hover:bg-cream-dark/20 text-gray-700 dark:text-cream font-bold rounded-2xl transition-all text-sm text-center"
              >
                Contact Support Desk
              </Link>
            </div>
          </div>

          {/* Hero Image / Banner */}
          <div className="lg:w-1/2 relative flex justify-center">
            <div className="relative w-72 sm:w-96 aspect-square rounded-full overflow-hidden border-8 border-white dark:border-dark-card shadow-2xl z-10 bg-cream-dark">
              <img
                src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=600&auto=format&fit=crop"
                alt="CastorGlow Organic Oil"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-accent/15 rounded-full blur-3xl"></div>
          </div>
        </div>
      </section>

      {/* Values Banner */}
      <section className="py-8 bg-primary dark:bg-primary-dark text-cream border-y border-white/10 w-full">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center space-y-2">
            <Leaf className="w-8 h-8 text-accent animate-bounce" />
            <h3 className="font-bold text-sm uppercase tracking-widest font-serif">100% Vegan & Bio</h3>
            <p className="text-xs text-cream/70">No synthetics, diluents, or artificial colors.</p>
          </div>
          <div className="flex flex-col items-center space-y-2 border-y sm:border-y-0 sm:border-x border-cream-light/10 py-4 sm:py-0">
            <ShieldCheck className="w-8 h-8 text-accent" />
            <h3 className="font-bold text-sm uppercase tracking-widest font-serif">Laboratory Certified</h3>
            <p className="text-xs text-cream/70">Hexane-free cold pressed clean extracts.</p>
          </div>
          <div className="flex flex-col items-center space-y-2">
            <TrendingUp className="w-8 h-8 text-accent" />
            <h3 className="font-bold text-sm uppercase tracking-widest font-serif">Cruelty-Free</h3>
            <p className="text-xs text-cream/70">Ethically sourced and responsibly packaged.</p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs uppercase tracking-widest text-primary dark:text-accent font-extrabold">
            Handpicked Selections
          </span>
          <h2 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
            Best Selling Elixirs
          </h2>
          <div className="w-16 h-1 bg-accent mx-auto rounded-full"></div>
        </div>

        {loading ? (
          <SkeletonLoader count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Benefits Guide Section */}
      <section className="py-20 bg-cream-light dark:bg-dark-card border-y border-cream-dark/50 dark:border-dark-border/40 w-full px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-12">
            <span className="text-xs uppercase tracking-widest text-primary dark:text-accent font-extrabold">
              Lab Research Benefits
            </span>
            <h2 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Pure Benefits For You
            </h2>
            <div className="flex justify-center gap-4 mt-6">
              {Object.keys(benefits).map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveBenefit(key)}
                  className={`px-5 py-2 text-xs uppercase tracking-wider font-bold rounded-full border transition-all ${
                    activeBenefit === key
                      ? "bg-primary text-cream border-primary shadow-md"
                      : "bg-white dark:bg-dark-bg border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent"
                  }`}
                >
                  {key} Use
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-12 bg-white dark:bg-dark-bg p-8 rounded-3xl border border-cream-dark/40 dark:border-dark-border/40 shadow-sm">
            <div className="lg:w-1/2 space-y-6">
              <div>
                <p className="text-xs font-semibold text-accent uppercase tracking-wider">
                  {benefits[activeBenefit].subtitle}
                </p>
                <h3 className="text-2xl font-serif font-bold text-secondary-dark dark:text-cream mt-1">
                  {benefits[activeBenefit].title}
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-sans">
                {benefits[activeBenefit].description}
              </p>
              <ul className="space-y-2 text-sm font-sans font-semibold text-secondary dark:text-cream-dark">
                {benefits[activeBenefit].points.map((pt, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-primary dark:bg-accent rounded-full"></span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:w-1/2 rounded-2xl overflow-hidden aspect-video bg-cream-dark border border-cream-dark/40 max-h-[300px]">
              <img
                src={benefits[activeBenefit].image}
                alt={benefits[activeBenefit].title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs uppercase tracking-widest text-primary dark:text-accent font-extrabold">
            Need Guidance?
          </span>
          <h2 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
            Common Inquiries
          </h2>
          <div className="w-12 h-1 bg-accent mx-auto rounded-full"></div>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-2xl overflow-hidden transition-all shadow-sm"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left font-serif font-bold text-base text-secondary-dark dark:text-cream hover:bg-cream-light dark:hover:bg-dark-bg/30 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${
                    activeFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeFaq === idx && (
                <div className="px-5 pb-5 pt-1 text-sm text-gray-500 dark:text-gray-400 font-sans leading-relaxed border-t border-cream-light/60 dark:border-dark-border/20">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;