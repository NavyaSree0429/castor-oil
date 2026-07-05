import { useState, useEffect } from "react";
import { CartContext } from "./cartContext";
import API from "../api/axios";

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCart([]);
      return;
    }

    setLoading(true);
    try {
      const res = await API.get("/cart");
      if (res.data.success && res.data.cart) {
        const validProducts = (res.data.cart.products || []).filter(
          (item) => item.product !== null
        );
        setCart(validProducts);
      } else {
        setCart([]);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      const res = await API.post("/cart/add", { productId, quantity });
      if (res.data.success) {
        await fetchCart();
        return { success: true, message: "Added to cart successfully!" };
      }
      return { success: false, message: res.data.message || "Failed to add to cart" };
    } catch (error) {
      console.error("Error adding to cart:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Error adding to cart",
      };
    }
  };

  const updateCartQty = async (productId, quantity) => {
    if (quantity < 1) return await removeFromCart(productId);

    try {
      const res = await API.put("/cart/update", { productId, quantity });
      if (res.data.success) {
        setCart((prev) =>
          prev.map((item) =>
            item.product._id === productId ? { ...item, quantity } : item
          )
        );
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      console.error("Error updating cart quantity:", error);
      return { success: false, message: error.message };
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await API.delete(`/cart/remove/${productId}`);
      if (res.data.success) {
        setCart((prev) => prev.filter((item) => item.product._id !== productId));
        return { success: true, message: "Removed from cart successfully" };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      console.error("Error removing from cart:", error);
      return { success: false, message: error.message };
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cart.reduce(
    (acc, item) => acc + (item.product?.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        totalItems,
        totalPrice,
        fetchCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};