import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Leaf, Send, Heart } from "lucide-react";

function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-secondary-dark text-cream-light pt-16 pb-8 px-4 sm:px-6 lg:px-8 border-t border-secondary/20 transition-all duration-300 w-full">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Brand Column */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-primary text-cream flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-wider text-cream-light font-serif">
              CASTOR<span className="text-accent">GLOW</span>
            </span>
          </Link>
          <p className="text-sm text-cream-dark/80 leading-relaxed font-sans">
            Crafting premium, 100% natural cold-pressed castor oils and organic extracts. Nurture your hair, skin, and body with the purity of nature.
          </p>
          <div className="flex space-x-3 pt-2">
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-secondary text-cream flex items-center justify-center hover:bg-primary transition-colors text-sm font-semibold"
            >
              f
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-secondary text-cream flex items-center justify-center hover:bg-primary transition-colors text-sm font-semibold"
            >
              ig
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-secondary text-cream flex items-center justify-center hover:bg-primary transition-colors text-sm font-semibold"
            >
              tw
            </a>
          </div>
        </div>

        {/* Categories Column */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif">
            Product Lines
          </h3>
          <ul className="space-y-2.5 text-sm text-cream-dark/70 font-sans">
            <li>
              <Link to="/products?category=oils" className="hover:text-cream transition-colors">
                Cold-Pressed Castor Oil
              </Link>
            </li>
            <li>
              <Link to="/products?category=hair" className="hover:text-cream transition-colors">
                Hair Vitality Packs
              </Link>
            </li>
            <li>
              <Link to="/products?category=skin" className="hover:text-cream transition-colors">
                Skin Restoration Elixirs
              </Link>
            </li>
            <li>
              <Link to="/products?category=infusions" className="hover:text-cream transition-colors">
                Herbal Oil Infusions
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Support Column */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif">
            Customer Care
          </h3>
          <ul className="space-y-2.5 text-sm text-cream-dark/70 font-sans">
            <li>
              <Link to="/contact" className="hover:text-cream transition-colors">
                Support Desk & Tickets
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-cream transition-colors">
                Your Account
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-cream transition-colors">
                Track Orders
              </Link>
            </li>
            <li>
              <a href="#" className="hover:text-cream transition-colors">
                Returns Policy
              </a>
            </li>
          </ul>
        </div>

        {/* Newsletter Column */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-accent font-serif">
            Join Our Lab Club
          </h3>
          <p className="text-sm text-cream-dark/80 font-sans">
            Subscribe for exclusive organic recipes, early product drops, and 10% off your first extraction.
          </p>

          {subscribed ? (
            <div className="p-3 bg-primary/20 border border-primary/30 rounded-xl text-xs text-cream font-medium">
              Thank you for subscribing! Check your inbox for the discount code.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="relative flex max-w-sm">
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-secondary text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-accent border border-secondary-dark text-cream placeholder-cream-dark/60 font-sans"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-3.5 bg-accent hover:bg-accent-hover text-cream rounded-lg flex items-center justify-center transition-colors"
                aria-label="Subscribe"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-cream-dark/10 flex flex-col sm:flex-row items-center justify-between text-xs text-cream-dark/40 font-sans">
        <p>© {new Date().getFullYear()} CastorGlow Labs. All rights reserved.</p>
        <p className="flex items-center gap-1 mt-2 sm:mt-0">
          Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for clean beauty.
        </p>
      </div>
    </footer>
  );
}

export default Footer;