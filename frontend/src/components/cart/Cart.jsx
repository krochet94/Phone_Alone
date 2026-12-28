import React, { useEffect } from "react";
import { toast } from "sonner";
import MetaData from "../layouts/MetaData";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { addItemToCart, refreshCart, removeItemFromCart } from "../../actions/cartActions";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import QuantityStepper from "../layouts/QuantityStepper";
import { formatPrice, plural } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import { useConfirm } from "../layouts/ConfirmDialog";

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
  const incQuantity = (id, quantity, stock) => {
    const newQuantity = quantity + 1;
    if (newQuantity > stock) return;
    dispatch(addItemToCart(id, newQuantity));
  };

  const decQuantity = (id, quantity) => {
    const newQuantity = quantity - 1;
    if (newQuantity < 1) return;
    dispatch(addItemToCart(id, newQuantity));
  };

  const removeCartItemHandler = (id) => {
    dispatch(removeItemFromCart(id));
  };

  const checkoutHandler = () => {
    navigate(isAuthenticated ? "/shipping" : "/login?redirect=/shipping");
  };

  const totalUnits = cartItems.reduce(
    (acc, item) => acc + Number(item.quantity),
    0
  );
  const itemsPrice = cartItems.reduce(
    (acc, item) => acc + item.quantity * item.price,
    0
  );
  return (
    <>
      <MetaData title="Your Cart" />
      {confirmDialog}
      <div className="container page">
        {cartItems.length === 0 ? (
          <div className="empty-state empty-cart">
            <img src="/images/rooms/empty.webp" alt="" width="800" height="1000" />
            <h1 className="page-title">Your cart is empty</h1>
            <p className="text-muted">Browse the catalog and add a phone to get started.</p>
            <Link to="/" className="btn btn-primary">
              Shop phones
            </Link>
          </div>
        ) : (
          <>
            <h1 className="page-title">
              Your cart <span className="text-muted fs-5">({plural(cartItems.length, "item")})</span>
            </h1>
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <ul className="list-unstyled cart-list">
                  {cartItems.map((item) => (
                    <li className="cart-item surface" key={item.product}>
                      <img src={item.image} alt="" className="cart-item-image" style={roomStyle(item)} />
                      <div className="cart-item-info">
                        <Link to={`/product/${item.product}`} className="cart-item-name">
                          {item.name}
                        </Link>
                        <p className="cart-item-price">{formatPrice(item.price)}</p>
                      </div>
                      <QuantityStepper
                        value={item.quantity}
                        max={item.stock}
                        label={`Quantity of ${item.name}`}
                        onDecrease={() => decQuantity(item.product, item.quantity)}
                        onIncrease={() => incQuantity(item.product, item.quantity, item.stock)}
                      />
                      <button
                        type="button"
                        id="delete_cart_item"
                        className="btn btn-link"
                        aria-label={`Remove ${item.name} from cart`}
                        onClick={async () => {
                          const ok = await confirm({
                            title: "Remove from cart?",
                            body: `${item.name} will be taken out of your cart.`,
                            confirmLabel: "Remove",
                          });
                          if (ok) removeCartItemHandler(item.product);
                        }}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-12 col-lg-4">
                <section id="order_summary" className="surface" aria-labelledby="summary_heading">
                  <h2 id="summary_heading" className="h5">Order summary</h2>
                  <dl className="summary-list">
                    <div>
                      <dt>Units</dt>
                      <dd>{totalUnits}</dd>
                    </div>
                    <div className="summary-total">
                      <dt>Estimated total</dt>
                      <dd>{formatPrice(itemsPrice)}</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    id="checkout_btn"
                    className="btn btn-primary w-100"
                    onClick={checkoutHandler}
                  >
                    Check out
                  </button>
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Cart;
