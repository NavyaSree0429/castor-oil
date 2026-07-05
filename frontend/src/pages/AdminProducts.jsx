import { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { Shield, Plus, Edit2, Trash2, FolderPlus, X, Check, ArrowLeft, Search } from "lucide-react";

function AdminProducts() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Data State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = products.filter((p) => {
    return (
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Modals Toggle
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form State - Products
  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    description: "",
    price: 0,
    stock: 0,
    featured: false,
    images: [],
    sku: "",
    barcode: "",
    purityPercentage: 100,
    extractionMethod: "Cold Pressed",
    manufacturingDate: "",
    expiryDate: "",
    batchNumber: "",
    shelfLife: "24 Months",
    usageInstructions: "",
    safetyPrecautions: "",
    certificates: "Organic, ISO 9001",
    labReportUrl: "",
  });

  // Form State - Category
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [catSubmitLoading, setCatSubmitLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        API.get("/products"),
        API.get("/categories"),
      ]);

      if (prodRes.data.success) setProducts(prodRes.data.products || []);
      if (catRes.data.success) setCategories(catRes.data.categories || []);
    } catch (error) {
      console.error("Error loading products/categories:", error);
      toast.error("Failed to load catalog lists.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        toast.error("Admin console access denied.");
        navigate("/");
        return;
      }
      fetchData();
    }
  }, [user, authLoading]);

  // Product Add handler
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.category || !productForm.description) {
      toast.error("Please fill in required fields.");
      return;
    }

    try {
      const payload = {
        ...productForm,
        certificates: typeof productForm.certificates === "string"
          ? productForm.certificates.split(",").map(c => c.trim()).filter(Boolean)
          : []
      };
      const res = await API.post("/products", payload);
      if (res.data.success) {
        toast.success("Product created successfully!");
        setIsAddOpen(false);
        setProductForm({
          name: "",
          category: "",
          description: "",
          price: 0,
          stock: 0,
          featured: false,
          images: [],
          sku: "",
          barcode: "",
          purityPercentage: 100,
          extractionMethod: "Cold Pressed",
          manufacturingDate: "",
          expiryDate: "",
          batchNumber: "",
          shelfLife: "24 Months",
          usageInstructions: "",
          safetyPrecautions: "",
          certificates: "Organic, ISO 9001",
          labReportUrl: "",
        });
        fetchData();
      }
    } catch (error) {
      console.error("Error creating product:", error);
      toast.error(error.response?.data?.message || "Failed to create product.");
    }
  };

  // Product Edit handler
  const handleEditProduct = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      const payload = {
        ...productForm,
        certificates: typeof productForm.certificates === "string"
          ? productForm.certificates.split(",").map(c => c.trim()).filter(Boolean)
          : []
      };
      const res = await API.put(`/products/${selectedProduct._id}`, payload);
      if (res.data.success) {
        toast.success("Product updated successfully!");
        setIsEditOpen(false);
        setSelectedProduct(null);
        fetchData();
      }
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error(error.response?.data?.message || "Failed to update product.");
    }
  };

  // Product Delete handler
  const handleDeleteProduct = async (prodId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this product? This action is irreversible.");
    if (!confirmDelete) return;

    try {
      const res = await API.delete(`/products/${prodId}`);
      if (res.data.success) {
        toast.success("Product deleted successfully.");
        setProducts((prev) => prev.filter((p) => p._id !== prodId));
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product.");
    }
  };

  // Category Add handler
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    setCatSubmitLoading(true);
    try {
      const res = await API.post("/categories", {
        name: categoryName.trim(),
        description: categoryDesc.trim(),
      });

      if (res.data.success) {
        toast.success("Category created!");
        setCategoryName("");
        setCategoryDesc("");
        // Reload categories
        const catRes = await API.get("/categories");
        if (catRes.data.success) setCategories(catRes.data.categories || []);
      }
    } catch (error) {
      console.error("Category create error:", error);
      toast.error(error.response?.data?.message || "Failed to add category.");
    } finally {
      setCatSubmitLoading(false);
    }
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setProductForm({
      name: product.name || "",
      category: product.category?._id || "",
      description: product.description || "",
      price: product.price || 0,
      stock: product.stock || 0,
      featured: product.featured || false,
      images: product.images || [],
      sku: product.sku || "",
      barcode: product.barcode || "",
      purityPercentage: product.purityPercentage || 100,
      extractionMethod: product.extractionMethod || "Cold Pressed",
      manufacturingDate: product.manufacturingDate ? new Date(product.manufacturingDate).toISOString().split("T")[0] : "",
      expiryDate: product.expiryDate ? new Date(product.expiryDate).toISOString().split("T")[0] : "",
      batchNumber: product.batchNumber || "",
      shelfLife: product.shelfLife || "24 Months",
      usageInstructions: product.usageInstructions || "",
      safetyPrecautions: product.safetyPrecautions || "",
      certificates: Array.isArray(product.certificates) ? product.certificates.join(", ") : (product.certificates || ""),
      labReportUrl: product.labReportUrl || "",
    });
    setIsEditOpen(true);
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-400">Loading catalog management console...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Link
              to="/admin/dashboard"
              className="p-1.5 rounded-full hover:bg-cream-dark/30 dark:hover:bg-dark-border text-gray-400"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
                Catalog CRUD Console
              </h1>
              <p className="text-xs text-gray-450">Create, edit, or delete items inside public collections.</p>
            </div>
          </div>

          <button
            onClick={() => {
              setProductForm({ name: "", category: categories[0]?._id || "", description: "", price: 0, stock: 0, featured: false, images: [] });
              setIsAddOpen(true);
            }}
            className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Main Products Listing Table */}
          <div className="flex-1 w-full bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl overflow-hidden shadow-sm p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-cream-dark/30">
              <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                Active Store Products
              </h2>
              <div className="relative w-full sm:w-60">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-cream/30 dark:bg-dark-bg border border-cream-dark/50 dark:border-dark-border text-xs rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream"
                />
                <Search className="w-4 h-4 absolute left-3 top-2 text-gray-400" />
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                {products.length === 0 ? "No products added yet." : "No products match your search query."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left font-sans">
                  <thead>
                    <tr className="border-b border-cream-dark/35 dark:border-dark-border/30 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      <th className="pb-3">Product Name</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3 text-right">Price</th>
                      <th className="pb-3 text-center">Stock</th>
                      <th className="pb-3 text-center">Featured</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-dark/35 dark:divide-dark-border/30">
                    {filteredProducts.map((p) => (
                      <tr key={p._id} className="text-gray-700 dark:text-cream-dark hover:bg-cream-light/30">
                        <td className="py-4 font-bold flex items-center gap-2">
                          <img
                            src={p.images?.[0] || "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=60&auto=format&fit=crop"}
                            className="w-8 h-8 rounded-lg object-cover"
                            alt=""
                          />
                          <span className="line-clamp-1">{p.name}</span>
                        </td>
                        <td className="py-4">{p.category?.name || "Extract"}</td>
                        <td className="py-4 text-right font-semibold">${p.price?.toFixed(2)}</td>
                        <td className="py-4 text-center font-semibold">{p.stock}</td>
                        <td className="py-4 text-center">
                          {p.featured ? (
                            <span className="inline-block w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                          ) : (
                            <span className="inline-block w-2.5 h-2.5 bg-gray-200 dark:bg-dark-border rounded-full"></span>
                          )}
                        </td>
                        <td className="py-4 text-right space-x-1.5">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 bg-cream hover:bg-cream-dark dark:bg-dark-bg text-secondary-dark dark:text-cream rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-655 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Add Category Sidebar */}
          <div className="w-full lg:w-80 bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-cream-dark/30">
              <FolderPlus className="w-4.5 h-4.5 text-accent" />
              <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                Create Category
              </h2>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Skin Elixirs"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none focus:border-primary text-gray-700 dark:text-cream"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief extraction focus details..."
                  value={categoryDesc}
                  onChange={(e) => setCategoryDesc(e.target.value)}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs p-2.5 rounded-lg focus:outline-none focus:border-primary text-gray-700 dark:text-cream leading-relaxed"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={catSubmitLoading}
                className="w-full py-2 bg-primary hover:bg-primary-dark text-cream text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                {catSubmitLoading ? "Saving Category..." : "Add New Category"}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Product Add / Edit Modals */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-secondary-dark/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            {/* Close */}
            <button
              onClick={() => {
                setIsAddOpen(false);
                setIsEditOpen(false);
                setSelectedProduct(null);
              }}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-cream-dark/30 text-gray-400 hover:text-gray-650"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif font-extrabold text-xl text-secondary-dark dark:text-cream">
              {isAddOpen ? "Add New Extract Product" : "Edit Extract Product"}
            </h3>

            <form onSubmit={isAddOpen ? handleAddProduct : handleEditProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                    Product Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Pure Extract..."
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                    Category Group
                  </label>
                  <select
                    required
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                  >
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                  Product Description
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Elaborate details about organic elements, benefits and extraction type..."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none leading-relaxed"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="1"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                    Inventory Stock Count
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                  Image URL
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={productForm.images?.[0] || ""}
                  onChange={(e) => setProductForm({ ...productForm, images: [e.target.value] })}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                />
              </div>

              {/* Castor Details Sub-Grid */}
              <div className="border-t border-cream-dark/20 pt-4 space-y-4">
                <h4 className="font-serif font-bold text-sm text-secondary-dark dark:text-cream">Castor Oil Details & Inventory</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">SKU Number</label>
                    <input
                      type="text"
                      placeholder="e.g. CG-OIL-500ML"
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Barcode</label>
                    <input
                      type="text"
                      placeholder="e.g. 8901234567890"
                      value={productForm.barcode}
                      onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Purity (%)</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={productForm.purityPercentage}
                      onChange={(e) => setProductForm({ ...productForm, purityPercentage: parseFloat(e.target.value) })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Extraction Method</label>
                    <select
                      value={productForm.extractionMethod}
                      onChange={(e) => setProductForm({ ...productForm, extractionMethod: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none text-xs"
                    >
                      <option value="Cold Pressed">Cold Pressed</option>
                      <option value="Refined">Refined</option>
                      <option value="Medicinal">Medicinal</option>
                      <option value="Cosmetic Grade">Cosmetic Grade</option>
                      <option value="Industrial Grade">Industrial Grade</option>
                      <option value="Castor Seeds">Castor Seeds</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Shelf Life</label>
                    <input
                      type="text"
                      placeholder="e.g. 24 Months"
                      value={productForm.shelfLife}
                      onChange={(e) => setProductForm({ ...productForm, shelfLife: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Batch Number</label>
                    <input
                      type="text"
                      placeholder="e.g. CG-CAST-042"
                      value={productForm.batchNumber}
                      onChange={(e) => setProductForm({ ...productForm, batchNumber: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Mfg. Date</label>
                    <input
                      type="date"
                      value={productForm.manufacturingDate}
                      onChange={(e) => setProductForm({ ...productForm, manufacturingDate: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Expiry Date</label>
                    <input
                      type="date"
                      value={productForm.expiryDate}
                      onChange={(e) => setProductForm({ ...productForm, expiryDate: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Usage Instructions</label>
                    <textarea
                      rows={2}
                      placeholder="Directions for use..."
                      value={productForm.usageInstructions}
                      onChange={(e) => setProductForm({ ...productForm, usageInstructions: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none leading-relaxed"
                    ></textarea>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Safety Precautions</label>
                    <textarea
                      rows={2}
                      placeholder="Warnings and precautions..."
                      value={productForm.safetyPrecautions}
                      onChange={(e) => setProductForm({ ...productForm, safetyPrecautions: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none leading-relaxed"
                    ></textarea>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Certificates (Comma separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. Organic, ISO 9001, GMP"
                      value={productForm.certificates}
                      onChange={(e) => setProductForm({ ...productForm, certificates: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Lab Report URL (PDF)</label>
                    <input
                      type="text"
                      placeholder="https://example.com/report.pdf"
                      value={productForm.labReportUrl}
                      onChange={(e) => setProductForm({ ...productForm, labReportUrl: e.target.value })}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="featured-check"
                  checked={productForm.featured}
                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  className="rounded text-primary focus:ring-primary border-cream-dark"
                />
                <label htmlFor="featured-check" className="text-xs text-gray-500 font-bold cursor-pointer">
                  Feature this product on homepage list
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-cream-dark/35">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    setIsEditOpen(false);
                    setSelectedProduct(null);
                  }}
                  className="px-4 py-2 border border-cream-dark text-xs font-semibold rounded-lg text-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-cream text-xs font-semibold rounded-lg"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default AdminProducts;