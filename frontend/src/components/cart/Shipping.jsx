import React, { useState } from "react";
import MetaData from "../layouts/MetaData";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { countries } from "countries-list";
import { saveShippingInfo } from "../../actions/cartActions";
import CheckoutSteps from "./CheckoutSteps";
import "../../App.css";

const Shipping = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const countryList = Object.values(countries);
  const { shippingInfo: saved } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  // The address from this browser wins; otherwise the account's default address.
  const shippingInfo = saved && saved.address ? saved : (user && user.shippingInfo) || {};
  const [address, setAddress] = useState(shippingInfo.address ?? "");
  const [city, setCity] = useState(shippingInfo.city ?? "");
  const [postalCode, setPostalCode] = useState(shippingInfo.postalCode ?? "");
  const [phoneNo, setPhoneNo] = useState(shippingInfo.phoneNo ?? "");
  const [country, setCountry] = useState(shippingInfo.country ?? "");

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(saveShippingInfo({ address, city, phoneNo, postalCode, country }));
    navigate("/order/confirm");
  };

  return (
    <>
      <MetaData title="Shipping Info" />
      <CheckoutSteps shipping/>
      <div className="row wrapper">
        <div className="col-10 col-lg-5">
          <form className="shadow-lg" onSubmit={submitHandler}>
            <h1 className="mb-4">Shipping Info</h1>
            <div className="form-group">
              <label htmlFor="address_field">Address</label>
              <input
                type="text"
                id="address_field"
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="city_field">City</label>
              <input
                type="text"
                id="city_field"
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone_field">Phone No</label>
              <input
                type="tel"
                id="phone_field"
                className="form-control"
                value={phoneNo}
                onChange={(e) => setPhoneNo(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="postal_code_field">Postal Code</label>
              <input
                type="number"
                id="postal_code_field"
                className="form-control"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="country_field">Country</label>
              <select
                id="country_field"
                className="form-select"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select a country
                </option>
                {countryList.map((country) => (
                  <option key={country.name} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            <button id="shipping_btn" type="submit" className="btn w-100 py-3">
              CONTINUE
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Shipping;
