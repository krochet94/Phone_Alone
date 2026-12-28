import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router";
import { useSelector } from "react-redux";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { loadUser } from "./actions/userActions";
import store from "./store";
import "./App.css";
import Header from "./components/layouts/Header";
import Footer from "./components/layouts/Footer";
import Loader from "./components/layouts/Loader";
import Home from "./components/Home";
import ProtectedRoute from "./components/route/ProtectedRoute";
import NotForDemo from "./components/user/DemoNotice";
import AdminRoute from "./components/route/AdminRoute";
import CustomerRoute from "./components/route/CustomerRoute";
import CompareTray from "./features/compare/CompareTray";
import { useWishlistSync } from "./features/wishlist/useWishlistSync";
import WelcomeTour from "./features/demo/WelcomeTour";

// Every page except the catalog loads on demand, so the first visit
// downloads only what the home page needs.
const ProductDetails = lazy(() => import("./components/product/ProductDetails"));
const Login = lazy(() => import("./components/user/Login"));
const Register = lazy(() => import("./components/user/Register"));
const Profile = lazy(() => import("./components/user/Profile"));
const UpdateProfile = lazy(() => import("./components/user/UpdateProfile"));
const UpdatePassword = lazy(() => import("./components/user/UpdatePassword"));
const ForgotPassword = lazy(() => import("./components/user/ForgotPassword"));
const Cart = lazy(() => import("./components/cart/Cart"));
const Shipping = lazy(() => import("./components/cart/Shipping"));
const ConfirmOrder = lazy(() => import("./components/cart/ConfirmOrder"));
const OrderSuccess = lazy(() => import("./components/cart/OrderSuccess"));
const PaymentsDisabled = lazy(() => import("./components/cart/PaymentsDisabled"));
const Payment = lazy(() => import("./components/cart/Payment"));
const ListOrders = lazy(() => import("./components/order/ListOrders"));
const OrderDetails = lazy(() => import("./components/order/OrderDetails"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const Dashboard = lazy(() => import("./components/admin/Dashboard"));
const ProductList = lazy(() => import("./components/admin/ProductList"));
const NewProduct = lazy(() => import("./components/admin/NewProduct"));
const UpdateProduct = lazy(() => import("./components/admin/UpdateProduct"));
const OrderList = lazy(() => import("./components/admin/OrderList"));
const ProcessOrder = lazy(() => import("./components/admin/ProcessOrder"));
const UsersList = lazy(() => import("./components/admin/UsersList"));
const UpdateUser = lazy(() => import("./components/admin/UpdateUser"));
const ProductReviews = lazy(() => import("./components/admin/ProductReviews"));
const ComparePage = lazy(() => import("./features/compare/ComparePage"));
const WishlistPage = lazy(() => import("./features/wishlist/WishlistPage"));
const FindPhonePage = lazy(() => import("./features/quiz/FindPhonePage"));
const NotFound = lazy(() => import("./components/layouts/NotFound"));

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

function App() {
  useEffect(() => {
    store.dispatch(loadUser());
  }, []);

  const { user, loading } = useSelector((state) => state.auth);
  useWishlistSync();

  return (
    <Router>
      <div className="App">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search/:keyword" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/password/forgot" element={<ForgotPassword />} />
            <Route element={<CustomerRoute />}>
              <Route path="/cart" element={<Cart />} />
            </Route>
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/find" element={<FindPhonePage />} />

            {/* Authenticated Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/me/update" element={<NotForDemo><UpdateProfile /></NotForDemo>} />
              <Route path="/password/update" element={<NotForDemo><UpdatePassword /></NotForDemo>} />
              <Route element={<CustomerRoute />}>
                <Route path="/me" element={<Profile />} />
                <Route path="/shipping" element={<Shipping />} />
                <Route path="/order/confirm" element={<ConfirmOrder />} />
                <Route path="/orders/me" element={<ListOrders />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/order/:id" element={<OrderDetails />} />
                <Route path="/success" element={<OrderSuccess />} />
                <Route
                  path="/payment"
                  element={
                    stripePromise ? (
                      <Elements stripe={stripePromise}>
                        <Payment />
                      </Elements>
                    ) : (
                      <PaymentsDisabled />
                    )
                  }
                />
              </Route>

              {/*  Admin Routes */}
              <Route element={<AdminRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/admin/products" element={<ProductList />} />
                  <Route path="/admin/product" element={<NewProduct />} />
                  <Route path="/admin/product/:id" element={<UpdateProduct />} />
                  <Route path="/admin/orders" element={<OrderList />} />
                  <Route path="/admin/order/:id" element={<ProcessOrder />} />
                  <Route path="/admin/users" element={<UsersList />} />
                  <Route path="/admin/user/:id" element={<UpdateUser />} />
                  <Route path="/admin/reviews" element={<ProductReviews />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </main>
        <CompareTray />
        <WelcomeTour />
        {!loading && (!user || user.role !== "admin") && <Footer />}
      </div>
    </Router>
  );
}

export default App;
