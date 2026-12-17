import { BrowserRouter, Routes, Route } from "react-router";
import { lazy } from "react";
import { CartProvider } from "./context/CartProvider.jsx";
import Layout from "./components/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import VendorPage from "./pages/VendorPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import BecomeVendorPage from "./pages/BecomeVendorPage.jsx";
import RoleRoute from "./components/RoleRoute.jsx";

const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const SeedPage = lazy(() => import("./pages/SeedPage.jsx"));

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="vendor/:id" element={<VendorPage />} />
            <Route path="login" element={<AuthPage mode="login" />} />
            <Route path="register" element={<AuthPage mode="register" />} />
            <Route element={<ProtectedRoute />}>
              <Route path="cart" element={<CartPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="become-vendor" element={<BecomeVendorPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
            <Route element={<RoleRoute roles={["vendor"]} />}>
              <Route path="dashboard" element={<DashboardPage />} />
            </Route>
            <Route element={<RoleRoute roles={["admin"]} />}>
              <Route path="admin" element={<AdminPage />} />
            </Route>
            {import.meta.env.DEV && (
              <Route element={<RoleRoute roles={["admin"]} />}>
                <Route path="seed" element={<SeedPage />} />
              </Route>
            )}
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
