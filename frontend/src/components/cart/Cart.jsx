import React, { useEffect } from "react";
import { toast } from "sonner";
import MetaData from "../layouts/MetaData";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { addItemToCart, refreshCart, removeItemFromCart } from "../../actions/cartActions";
import { plural } from "../../lib/format";
import { useConfirm } from "../layouts/ConfirmDialog";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";

const EmptyCart = () => (
  <div className="empty-state empty-cart">
    <img src="/images/rooms/empty.webp" alt="" width="800" height="1000" />
    <h1 className="page-title">Your cart is empty</h1>
    <p className="text-muted">Browse the catalog and add a phone to get started.</p>
    <Link to="/" className="btn btn-primary">
      Shop phones
    </Link>
  </div>
);

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [confirm, confirmDialog] = useConfirm();

  // Re-check the saved cart against the catalog once per visit.
  useEffect(() => {
    dispatch(refreshCart()).then((removed) => {
      if (removed.length) {
        toast.info(`Removed from your cart (no longer available): ${removed.join(", ")}`);
      }
    });
  }, [dispatch]);

  const onQuantity = (id, quantity) => dispatch(addItemToCart(id, quantity));

  const onRemove = async (item) => {
    const ok = await confirm({
      title: "Remove from cart?",
      body: `${item.name} will be taken out of your cart.`,
      confirmLabel: "Remove",
    });
    if (ok) dispatch(removeItemFromCart(item.product));
  };

  const onCheckout = () => navigate(isAuthenticated ? "/shipping" : "/login?redirect=/shipping");

  return (
    <>
      <MetaData title="Your Cart" />
      {confirmDialog}
      <div className="container page">
        {cartItems.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <h1 className="page-title">
              Your cart <span className="text-muted fs-5">({plural(cartItems.length, "item")})</span>
            </h1>
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <ul className="list-unstyled cart-list">
                  {cartItems.map((item) => (
                    <CartItem key={item.product} item={item} onQuantity={onQuantity} onRemove={onRemove} />
                  ))}
                </ul>
              </div>
              <div className="col-12 col-lg-4">
                <CartSummary cartItems={cartItems} onCheckout={onCheckout} />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Cart;
