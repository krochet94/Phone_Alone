import { configureStore } from "@reduxjs/toolkit";
import {
  productsReducer,
  productReducer,
  productDetailsReducer,
  newReviewReducer,
  newProductReducer,
  productReviewsReducer,
  reviewReducer,
} from "./reducers/productReducers";
import {
  authReducer,
  userReducer,
  forgotPasswordReducer,
  allUsersReducer,
  userDetailsReducer,
} from "./reducers/userReducers";
import { cartReducer } from "./reducers/cartReducers";
import {
  newOrderReducer,
  myOrdersReducer,
  orderDetailsReducer,
  allOrdersReducer,
  orderReducer,
} from "./reducers/orderReducers";
import wishlistReducer from "./features/wishlist/wishlistSlice";

const readJson = (storage, key, fallback) => {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const reducer = {
  products: productsReducer,
  productDetails: productDetailsReducer,
  newProduct: newProductReducer,
  product: productReducer,
  newReview: newReviewReducer,
  productReviews: productReviewsReducer,
  review: reviewReducer,

  auth: authReducer,
  user: userReducer,
  forgotPassword: forgotPasswordReducer,
  allUsers: allUsersReducer,
  userDetails: userDetailsReducer,

  cart: cartReducer,

  newOrder: newOrderReducer,
  myOrders: myOrdersReducer,
  orderDetails: orderDetailsReducer,
  allOrders: allOrdersReducer,
  order: orderReducer,

  wishlist: wishlistReducer,
};

// Redux Toolkit store: thunk and the DevTools hookup come built in.
// Tests call makeStore() with their own state; the app uses the default export.
export const makeStore = (preloadedState) =>
  configureStore({
    reducer,
    preloadedState,
    // The legacy reducers keep server data as-is; skip the dev-only checks that
    // would flag base64 image strings and large payloads as slow.
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }),
  });

const store = makeStore({
  cart: {
    cartItems: readJson(localStorage, "cartItems", []),
    shippingInfo: readJson(localStorage, "shippingInfo", {}),
  },
});

export default store;
