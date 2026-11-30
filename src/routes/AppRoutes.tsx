// src/routes/AppRoutes.tsx
import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import Home from "../pages/Home";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { VerifyEmail } from "../pages/VerifyEmail";
import { ResetPassword } from "../pages/ResetPassword";
import Products from "../pages/Products";
import { About } from "../pages/About";
import { Cart } from "../pages/Cart";
import { Checkout } from "../pages/Checkout";
import { Payment } from "../pages/Payment";
import { PaymentResult } from "../pages/PaymentResult";
import { CartProvider } from "../context/CartContext";
import CartSidebar from "../components/cart/CartSidebar";
import { UserProfile } from "../pages/UserProfile";
import { AdminProfile } from "../pages/AdminProfile";
import { Profile } from "../pages/Profile";
import { Inventory } from "../pages/Inventory";
import BoletasFacturas from "../pages/BoletasFacturas";
import { Category } from "../pages/Category";
import { MyOrders } from "../pages/MyOrders";
import RealtimeNotifier from "../components/realtime/RealtimeNotifier";
import WhatsAppButton from "../components/whatsapp/WhatsAppButton";
import AdminRoute from "../components/routing/AdminRoute";
import ServerWakeNotice from "../components/ui/ServerWakeNotice";
import NotFound from "../pages/NotFound";

function GlobalNavigationListener() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const handleNavigate = (event: Event) => {
      const target = (event as CustomEvent<string>).detail;
      if (target) {
        navigate(target, { replace: true });
      }
    };
    window.addEventListener("hurios-navigate", handleNavigate);
    return () => {
      window.removeEventListener("hurios-navigate", handleNavigate);
    };
  }, [navigate]);

  return null;
}

interface AppRoutesProps {
  showFloatingWidgets?: boolean;
}

const AppRoutes: React.FC<AppRoutesProps> = ({ showFloatingWidgets = true }) => (
  <CartProvider>
    <Router>
      <GlobalNavigationListener />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/products" element={<Products />} />
        <Route path="/category/:categoryId" element={<Category />} />
        <Route path="/about" element={<About />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/pago/exito" element={<PaymentResult />} />
        <Route path="/pago/fallo" element={<PaymentResult />} />
        <Route path="/pago/pendiente" element={<PaymentResult />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/user-profile" element={<UserProfile />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/admin-profile" element={<AdminRoute><AdminProfile /></AdminRoute>} />
        <Route path="/inventario" element={<AdminRoute><Inventory /></AdminRoute>} />
        <Route path="/boletas-facturas" element={<AdminRoute><BoletasFacturas /></AdminRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* CartSidebar global - se muestra en toda la aplicación */}
      <CartSidebar />

      <ServerWakeNotice />

      {/* Notificador WebSocket en tiempo real (dentro de Router para navegación SPA sin recarga) y WhatsApp */}
      {showFloatingWidgets && (
        <>
          <RealtimeNotifier />
          <WhatsAppButton />
        </>
      )}
    </Router>
  </CartProvider>
);

export default AppRoutes;
