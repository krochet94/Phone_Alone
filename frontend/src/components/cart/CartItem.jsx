import React from "react";
import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import QuantityStepper from "../layouts/QuantityStepper";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";

// One phone in the cart: picture in its room colours, name, price, quantity
// and remove. The stepper stays between 1 and the stock left.
const CartItem = ({ item, onQuantity, onRemove }) => (
  <li className="cart-item surface">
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
      onDecrease={() => item.quantity > 1 && onQuantity(item.product, item.quantity - 1)}
      onIncrease={() => item.quantity < item.stock && onQuantity(item.product, item.quantity + 1)}
    />
    <button
      type="button"
      id="delete_cart_item"
      className="btn btn-link"
      aria-label={`Remove ${item.name} from cart`}
      onClick={() => onRemove(item)}
    >
      <FontAwesomeIcon icon={faTrash} />
    </button>
  </li>
);

export default CartItem;
