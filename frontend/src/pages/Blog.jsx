import { useState, useContext } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/authContext";
import { BookOpen, Sprout, Award } from "lucide-react";

function Blog() {
  const { t, language } = useContext(AuthContext);

  const posts = [
    {
      title: "Sustainable Castor Farming Tips for Indian Agriculture",
      teluguTitle: "భారతీయ వ్యవసాయంలో ఆముదం సాగు చిట్కాలు",
      desc: "Castor is a highly drought-resistant crop. Using line-sowing techniques and organic compost doubles yield while minimizing water consumption in semi-arid zones.",
      teluguDesc: "ఆముదం తక్కువ నీటితో పండే పంట. లైన్ సాగు పద్ధతులు మరియు సేంద్రీయ ఎరువులను ఉపయోగించడం ద్వారా తక్కువ నీటితో రెట్టింపు దిగుబడి సాధించవచ్చు.",
      category: "Farmer Guides",
      readTime: "7 min read",
      date: "May 2026",
      image: "https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "The Therapeutic & Industrial Benefits of Castor Oil",
      teluguTitle: "ఆముదం నూనె యొక్క ఆరోగ్య మరియు పారిశ్రామిక ప్రయోజనాలు",
      desc: "Castor oil is a powerful source of ricinoleic acid. Used globally in medicine, high-performance lubricants, skincare products, and eco-friendly coatings.",
      teluguDesc: "ఆముదం నూనెలో రిసినోలిక్ యాసిడ్ పుష్కలంగా ఉంటుంది. ఇది వైద్య రంగంలో, సౌందర్య సాధనాలలో మరియు పారిశ్రామిక లూబ్రికెంట్లలో విస్తృతంగా ఉపయోగించబడుతుంది.",
      category: "Purity Check",
      readTime: "6 min read",
      date: "Jun 2026",
      image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "Why Transition to Organic Castor Cultivation?",
      teluguTitle: "సేంద్రీయ ఆముదం సాగు వైపు ఎందుకు సాగాలి?",
      desc: "Organic farming safeguards the eco-system. By avoiding synthetic chemical agents, organic castor farmers can fetch premium market prices and restore soil health.",
      teluguDesc: "సేంద్రీయ వ్యవసాయం పర్యావరణాన్ని రక్షిస్తుంది. రసాయన ఎరువులను నివారించడం ద్వారా ఆముదం పంటకు మార్కెట్‌లో మంచి ధర లభిస్తుంది మరియు భూసారం పెరుగుతుంది.",
      category: "Organic Practices",
      readTime: "8 min read",
      date: "Jul 2026",
      image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "A Beginner's Guide to Castor Seed Cultivation",
      teluguTitle: "ఆముదం గింజల సాగుకు ఒక ప్రాథమిక గైడ్",
      desc: "Understanding germination dynamics, row spacing, and soil temperature holds the key to high-grade castor cultivation. Learn the seasonal sowing windows.",
      teluguDesc: "మొలకల సామర్థ్యం, లైన్ దూరం మరియు నేల ఉష్ణోగ్రతను అర్థం చేసుకోవడం ద్వారా నాణ్యమైన ఆముదం సాగు చేయవచ్చు. సరైన నాటడం సమయాన్ని తెలుసుకోండి.",
      category: "Cultivation Tips",
      readTime: "5 min read",
      date: "Jul 2026",
      image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "Eco-Friendly Pest Control for Castor Plants",
      teluguTitle: "ఆముదం మొక్కలలో సహజ క్రిమిసంహారక పద్ధతులు",
      desc: "Castor crops are prone to semiloopers and capsule borers. Deploying neem-based bio-pesticides and natural predators controls pests without degrading soil purity.",
      teluguDesc: "ఆముదం పంటకు సెమీలూపర్ మరియు క్యాప్సూల్ బోర్ పురుగులు హాని కలిగిస్తాయి. వేప నూనె వంటి సహజ క్రిమిసంహారకాల ద్వారా వీటిని సురక్షితంగా నివారించవచ్చు.",
      category: "Crop Protection",
      readTime: "7 min read",
      date: "Aug 2026",
      image: "https://images.unsplash.com/photo-1560493676-04071c5f467b?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "When & How: Best Harvesting Practices for Castor Pods",
      teluguTitle: "ఆముదం కాయల కోతకు ఉత్తమ పద్ధతులు మరియు సమయం",
      desc: "Harvest castor spikes when pods turn golden brown. Standardized hand-picking and solar drying ensure seeds retain high oil concentrations.",
      teluguDesc: "ఆముదం కాయలు బంగారు గోధుమ రంగులోకి మారినప్పుడు వాటిని కోయాలి. చేతితో కోయడం మరియు ఎండలో ఆరబెట్టడం ద్వారా గింజలలో నూనె శాతం అధికంగా ఉంటుంది.",
      category: "Harvesting Guides",
      readTime: "6 min read",
      date: "Sep 2026",
      image: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "Mastering Soil Preparation for Castor Sowing",
      teluguTitle: "ఆముదం సాగుకు అనువైన నేల తయారీ పద్ధతులు",
      desc: "Castor thrives in well-drained sandy loams. Learn how deep plowing, organic manure incorporation, and pH correction prepare the soil for seeding.",
      teluguDesc: "ఆముదం పంటకు ఇసుకతో కూడిన లోమ్ నేలలు ఎంతో అనుకూలం. లోతైన దున్నడం మరియు సేంద్రీయ ఎరువులను కలపడం ద్వారా నేలను సిద్ధం చేయవచ్చు.",
      category: "Soil Science",
      readTime: "5 min read",
      date: "Oct 2026",
      image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "Smart Irrigation Strategies for Water-Scarce Zones",
      teluguTitle: "నీటి కొరత ఉన్న ప్రాంతాలలో స్మార్ట్ నీటి పారుదల పద్ధతులు",
      desc: "Drip irrigation delivers water directly to castor root zones, cutting consumption by 40% while boosting yield in arid and semi-arid conditions.",
      teluguDesc: "బిందు సేద్యం (డ్రిప్ ఇరిగేషన్) ద్వారా నీటిని నేరుగా ఆముదం వేర్లకు అందించి, నీటి వాడకాన్ని 40% తగ్గించవచ్చు మరియు దిగుబడిని పెంచవచ్చు.",
      category: "Irrigation Tech",
      readTime: "6 min read",
      date: "Nov 2026",
      image: "https://images.unsplash.com/photo-1508873696983-2df519f0397e?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "Castor Seed Cake: The Gold Standard Organic Fertilizer",
      teluguTitle: "ఆముదాల పిండి: అత్యుత్తమ సేంద్రీయ ఎరువు",
      desc: "Castor seed cake (fertilizer) is a byproduct of cold-pressed oil extraction. Rich in nitrogen, phosphorus, and potassium, it naturally prevents soil pathogens and nematode infections.",
      teluguDesc: "ఆముదాల నూనె తీసిన తర్వాత మిగిలే పిండి నాణైమైన సేంద్రీయ ఎరువు. ఇందులో నత్రజని, భాస్వరం మరియు పొటాషియం పుష్కలంగా ఉంటాయి. ఇది నేలలో హానికరమైన పురుగులు మరియు నెమటోడ్లను నివారిస్తుంది.",
      category: "Fertilizer Insights",
      readTime: "5 min read",
      date: "Dec 2026",
      image: "https://images.unsplash.com/photo-1595855759920-86582396756a?q=80&w=400&auto=format&fit=crop"
    },
    {
      title: "Proper Storage Methods to Maintain Seed Quality",
      teluguTitle: "ఆముదం గింజల నిల్వ పద్ధతులు మరియు నాణ్యత రక్షణ",
      desc: "Humidity ruins oil content during storage. Learn how airtight canvas bags and ventilation control prevent moisture build-up and fungal decay.",
      teluguDesc: "నిల్వ ఉంచినప్పుడు తేమ వల్ల గింజలలో నూనె నాణ్యత దెబ్బతింటుంది. గాలి చొరబడని సంచులలో భద్రపరచడం ద్వారా నాణ్యతను కాపాడుకోవచ్చు.",
      category: "Storage Guides",
      readTime: "4 min read",
      date: "Jan 2027",
      image: "https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?q=80&w=400&auto=format&fit=crop"
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300 font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Banner Section */}
        <div className="bg-primary text-cream rounded-3xl p-8 sm:p-12 shadow-md relative overflow-hidden flex flex-col justify-center">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-12 translate-y-6">
            <Sprout className="w-80 h-80" />
          </div>
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="px-3 py-1 bg-accent text-white text-xs font-bold rounded-full uppercase tracking-wider">
              {language === "en" ? "Knowledge Hub" : "విజ్ఞాన కేంద్రం"}
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-extrabold leading-tight">
              {language === "en" ? "Agriculture & Castor Oil Research" : "వ్యవసాయం & ఆముదం నూనె పరిశోధన"}
            </h1>
            <p className="text-sm text-cream/80 leading-relaxed">
              {language === "en" 
                ? "Discover purity verification techniques, benefits of organic fertilizer cake, and guidelines from sustainable growers."
                : "శుద్ధతను ధృవీకరించే పద్ధతులు, సేంద్రీయ ఎరువు పిండి ప్రయోజనాలు మరియు వ్యవసాయ చిట్కాలను తెలుసుకోండి."}
            </p>
          </div>
        </div>

        {/* Dynamic Blog Grid */}
        <div className="space-y-6">
          <h2 className="text-2xl font-serif font-extrabold text-secondary-dark dark:text-cream flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent" />
            {language === "en" ? "Educational Resources" : "విద్యా వనరులు"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <div key={idx} className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl shadow-sm overflow-hidden flex flex-col hover:border-primary transition-all">
                <div className="h-48 overflow-hidden bg-cream-light flex-shrink-0">
                  <img src={post.image} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-accent">
                      <span>{post.category}</span>
                      <span className="text-gray-400">{post.readTime}</span>
                    </div>
                    <h3 className="text-base font-serif font-extrabold text-secondary-dark dark:text-cream leading-snug">
                      {language === "en" ? post.title : post.teluguTitle}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-450 leading-relaxed">
                      {language === "en" ? post.desc : post.teluguDesc}
                    </p>
                  </div>
                  <div className="text-[10px] text-gray-400 pt-3 border-t border-cream-dark/20 font-medium">
                    Published: {post.date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Castor seed cake fertilizer information block */}
        <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h3 className="text-xl font-serif font-extrabold text-secondary-dark dark:text-cream flex items-center gap-2">
              <Sprout className="w-5 h-5 text-accent" />
              {language === "en" ? "Nutritional Values of Castor Cake" : "ఆముద పిండి పోషక విలువలు"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-450 leading-relaxed">
              {language === "en"
                ? "Castor seed cake acts as a natural nematocide, protecting roots from soil pests. It slowly releases essential trace elements, making it ideal for organic vegetable growth and farming yield improvement."
                : "ఆముదం పిండి సహజ నెమటోసైడ్‌గా పనిచేస్తుంది, వేర్లను పురుగుల నుండి రక్షిస్తుంది. ఇది కూరగాయల సాగుకు మరియు పంటల నాణ్యత పెంచడానికి ఎంతో ఉపయోగపడుతుంది."}
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="bg-cream-light/45 dark:bg-dark-bg p-3 rounded-2xl border border-cream-dark/10 text-center">
                <span className="block text-lg font-serif font-extrabold text-primary dark:text-accent">4.5%</span>
                <span className="text-[9px] text-gray-450 font-bold uppercase block tracking-wider">Nitrogen (N)</span>
              </div>
              <div className="bg-cream-light/45 dark:bg-dark-bg p-3 rounded-2xl border border-cream-dark/10 text-center">
                <span className="block text-lg font-serif font-extrabold text-primary dark:text-accent">1.8%</span>
                <span className="text-[9px] text-gray-450 font-bold uppercase block tracking-wider">Phosphorus (P)</span>
              </div>
              <div className="bg-cream-light/45 dark:bg-dark-bg p-3 rounded-2xl border border-cream-dark/10 text-center">
                <span className="block text-lg font-serif font-extrabold text-primary dark:text-accent">1.5%</span>
                <span className="text-[9px] text-gray-450 font-bold uppercase block tracking-wider">Potassium (K)</span>
              </div>
            </div>
          </div>
          <div className="h-64 rounded-2xl overflow-hidden bg-cream-light border">
            <img 
              src="https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?q=80&w=600&auto=format&fit=crop" 
              alt="Organic Fertilizers" 
              className="w-full h-full object-cover" 
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Blog;
