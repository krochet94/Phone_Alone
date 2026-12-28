import React from "react";

export const EMPTY_SPECS = {
  processor: "",
  memory: 0,
  storage: 0,
  display: 0,
  camera: { front: 0, rear: 0 },
  os: "",
  battery: "",
  charging: "",
  refresh: "",
  weight: "",
  network: "",
};

// [key, label, type, optional]
const FIELDS = [
  ["processor", "Processor", "text"],
  ["memory", "Memory (GB)", "number"],
  ["storage", "Storage (GB)", "number"],
  ["display", "Display (inches)", "number"],
  ["front", "Front camera (MP)", "number"],
  ["rear", "Rear camera (MP)", "number"],
  ["os", "OS", "text"],
  ["battery", "Battery (mAh)", "number", true],
  ["charging", "Charging (W)", "number", true],
  ["refresh", "Refresh rate (Hz)", "number", true],
  ["weight", "Weight (g)", "number", true],
];

const CAMERA = ["front", "rear"];

// Every spec the API accepts, shared by the new and edit product forms.
// Battery, charging, refresh rate, weight and network are optional.
const SpecFields = ({ specs, onChange }) => {
  const value = (key) => (CAMERA.includes(key) ? specs.camera?.[key] : specs[key]) ?? "";
  const set = (key, v) =>
    onChange(CAMERA.includes(key) ? { ...specs, camera: { ...specs.camera, [key]: v } } : { ...specs, [key]: v });

  return (
    <fieldset className="shadow p-3 mb-3" id="specs_field">
      <legend className="fs-6 fw-semibold">Specs</legend>
      <div className="row g-2">
        {FIELDS.map(([key, label, type, optional]) => (
          <div className="form-group col-sm-6" key={key}>
            <label htmlFor={`${key}_field`}>
              {label}
              {optional && <span className="text-muted small"> (optional)</span>}
            </label>
            <input type={type} id={`${key}_field`} className="form-control" name={key} value={value(key)}
              onChange={(e) => set(key, e.target.value)} />
          </div>
        ))}
        <div className="form-group col-sm-6">
          <label htmlFor="network_field">
            Network <span className="text-muted small">(optional)</span>
          </label>
          <select id="network_field" className="form-select" value={specs.network || ""} onChange={(e) => set("network", e.target.value)}>
            <option value="">Not set</option>
            <option value="5G">5G</option>
            <option value="4G">4G</option>
          </select>
        </div>
      </div>
    </fieldset>
  );
};

export default SpecFields;
