import React, { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { countries } from "countries-list";
import { LOAD_USER_SUCCESS } from "../../constants/userConstants";
import { errorMessage } from "../../lib/api";
import { AddressCard } from "../order/orderUi";

const FIELDS = [
  ["address", "Address"],
  ["city", "City"],
  ["postalCode", "Postal code"],
  ["phoneNo", "Phone"],
];
const COUNTRIES = Object.values(countries).map((c) => c.name).sort();

// The default address that prefills checkout. The demo account sees it read-only.
const AddressEditor = ({ user }) => {
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => ({
    address: "", city: "", postalCode: "", phoneNo: "", country: "", ...(user.shippingInfo || {}),
  }));
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.put("/api/v1/me/shipping", { shippingInfo: form });
      dispatch({ type: LOAD_USER_SUCCESS, payload: data.user });
      toast.success("Default address saved");
      setEditing(false);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <AddressCard info={user.shippingInfo} title="Default address">
        {user.demo ? (
          <p className="small text-muted mt-2 mb-0">The demo address is read-only.</p>
        ) : (
          <button type="button" className="btn btn-sm btn-outline-primary mt-3" onClick={() => setEditing(true)}>
            {user.shippingInfo ? "Edit address" : "Add address"}
          </button>
        )}
      </AddressCard>
    );
  }

  return (
    <form className="info-card" onSubmit={save} aria-label="Default address">
      <h2 className="h6 info-card-title">Default address</h2>
      {FIELDS.map(([key, label]) => (
        <div className="mb-2" key={key}>
          <label htmlFor={`addr_${key}`} className="form-label small mb-0">{label}</label>
          <input id={`addr_${key}`} className="form-control form-control-sm" value={form[key]} onChange={set(key)} required />
        </div>
      ))}
      <div className="mb-3">
        <label htmlFor="addr_country" className="form-label small mb-0">Country</label>
        <select id="addr_country" className="form-select form-select-sm" value={form.country} onChange={set("country")} required>
          <option value="">Choose…</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-sm btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default AddressEditor;
