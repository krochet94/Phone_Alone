import axios from "axios";
import { ADD_TO_CART, REMOVE_ITEM_CART, SAVE_SHIPPING_INFO,
  CLEAR_CART } from "../constants/cartConstants";

const toCartItem = (product, quantity) => ({
  product: product._id,
  name: product.name,
  price: product.price,
  image: product.images?.[0]?.url || "",
  stock: product.stock,
  room: product.room || null,
  quantity,
});

const saveCart = (getState) =>
  localStorage.setItem("cartItems", JSON.stringify(getState().cart.cartItems));

export const addItemToCart = (id, quantity) => async (dispatch, getState) => {
  const { data } = await axios.get(`/api/v1/product/${id}`);
  dispatch({ type: ADD_TO_CART, payload: toCartItem(data.product, quantity) });
  saveCart(getState);
};

// The cart lives in localStorage, so it can outlive the catalog (a phone that
// was removed, a new price or stock). Re-read every item: drop the ones that
// are gone or sold out, refresh the rest, and return the names dropped.
export const refreshCart = () => async (dispatch, getState) => {
  const items = getState().cart.cartItems;
  const results = await Promise.allSettled(
    items.map((item) => axios.get(`/api/v1/product/${item.product}`))
  );
  const removed = [];
  results.forEach((result, i) => {
    const item = items[i];
    if (result.status === "rejected") {
      // Only a 404 means the phone is gone; a network error keeps the item.
      if (result.reason?.response?.status === 404) {
        removed.push(item.name);
        dispatch({ type: REMOVE_ITEM_CART, payload: item.product });
      }
      return;
    }
    const product = result.value.data.product;
    if (product.stock < 1) {
      removed.push(item.name);
      dispatch({ type: REMOVE_ITEM_CART, payload: item.product });
      return;
    }
    const quantity = Math.min(Number(item.quantity), product.stock);
    dispatch({ type: ADD_TO_CART, payload: toCartItem(product, quantity) });
  });
  saveCart(getState);
  return removed;
};

export const removeItemFromCart = (id) => async (dispatch, getState) => {
  dispatch({
    type: REMOVE_ITEM_CART,
    payload: id,
  });
  saveCart(getState);
};

export const saveShippingInfo = (data) => async (dispatch) => {
  dispatch({
    type: SAVE_SHIPPING_INFO,
    payload: data,
  });

  localStorage.setItem("shippingInfo", JSON.stringify(data));
};

export const clearCart = () => (dispatch) => {
  dispatch({ type: CLEAR_CART });
  localStorage.removeItem("cartItems");
  sessionStorage.removeItem("orderInfo");
};
