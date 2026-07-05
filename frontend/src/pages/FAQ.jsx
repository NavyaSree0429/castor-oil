import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { HelpCircle, ChevronDown, ChevronUp, Leaf, Truck, CreditCard, RefreshCw } from "lucide-react";

function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  const faqData = [
    {
      category: "extracts",
      question: "What makes CastorGlow oils unique?",
      answer: "All our castor oil extracts are premium, 100% organic, cold-pressed, and completely hexane-free. We extract them at low temperatures to ensure the ricinoleic acid and essential nutrients remain fully intact for maximum dermal and hair benefits.",
    },
    {
      category: "extracts",
      question: "Is this extract safe for facial application?",
      answer: "Yes, our organic extracts are dermatologist-tested and hypoallergenic. However, castor oil is a rich, thick lipid; we recommend doing a patch test on your inner arm first, or diluting it with lighter oils like organic jojoba or rosehip.",
    },
    {
      category: "extracts",
      question: "Can I use CastorGlow for eyelash and eyebrow growth?",
      answer: "Absolutely! Castor oil is historically celebrated for enriching lashes and brows. Apply a tiny droplet using a clean spoolie brush before bedtime. Be careful to avoid getting it directly inside your eyes.",
    },
    {
      category: "orders",
      question: "How can I trace my order status?",
      answer: "Once placed, you can monitor your order in the 'Order Invoices' history panel. It features a live visual timeline tracking phases: Pending, Processing, Shipped, and Delivered.",
    },
    {
      category: "orders",
      question: "Can I cancel my extraction order?",
      answer: "Orders can be cancelled directly from your history page, provided they haven't transitioned to 'Shipped' or 'Delivered' status. Once cancelled, your inventory stock is automatically restored, and payments are refunded.",
    },
    {
      category: "payments",
      question: "What payment options are supported?",
      answer: "We support secure online credit card payments via Stripe and Cash on Delivery (COD) for ultimate convenience. You can select your preference during checkout.",
    },
    {
      category: "payments",
      question: "How do return requests work?",
      answer: "If you receive a damaged or unsatisfactory bottle, you can initiate a 'Return Request' from your Orders page within 15 days of delivery. Our lab team will inspect the request and process a full refund or exchange.",
    },
  ];

  const filteredFaqs = activeTab === "all" ? faqData : faqData.filter(f => f.category === activeTab);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const getIcon = (cat) => {
    if (cat === "extracts") return <Leaf className="w-5 h-5 text-accent" />;
    if (cat === "orders") return <Truck className="w-5 h-5 text-primary" />;
    return <CreditCard className="w-5 h-5 text-amber-500" />;
  };

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 py-12">
        <div className="text-center space-y-3 mb-10">
          <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-secondary-dark dark:text-cream">
            Frequently Asked Queries
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-sans max-w-xl mx-auto">
            Find laboratory information about our organic extraction procedures, checkout transactions, and returns.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex justify-center gap-2 mb-8 font-sans">
          {["all", "extracts", "orders", "payments"].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setOpenIndex(null);
              }}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all ${
                activeTab === tab
                  ? "bg-primary border-primary text-cream shadow-sm"
                  : "bg-white dark:bg-dark-card border-cream-dark dark:border-dark-border text-gray-500 hover:bg-cream-light"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-2xl shadow-sm overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between p-5 text-left focus:outline-none"
                >
                  <div className="flex items-center gap-3.5 pr-4">
                    {getIcon(faq.category)}
                    <span className="font-serif font-bold text-sm sm:text-base text-secondary-dark dark:text-cream">
                      {faq.question}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-cream-light dark:border-dark-border/20 animate-in fade-in duration-200">
                    <p className="text-sm text-gray-650 dark:text-gray-300 leading-relaxed font-sans font-medium">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default FAQ;
