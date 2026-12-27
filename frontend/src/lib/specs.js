// One description of every phone spec, grouped the way the product page shows
// them. `better` says which way wins in a comparison (null: no winner).
// Optional specs (battery, charging, refresh, weight, network) may be missing
// on phones added in the admin; `value` returns undefined for those.
const num = (v) => (v === undefined || v === null || v === "" ? undefined : Number(v));

export const SPEC_GROUPS = [
  {
    title: "Performance",
    specs: [
      { key: "processor", label: "Processor", value: (s) => s.processor, format: (v) => v },
      { key: "memory", label: "Memory (RAM)", value: (s) => num(s.memory), format: (v) => `${v} GB`, better: "high" },
      { key: "storage", label: "Storage", value: (s) => num(s.storage), format: (v) => `${v} GB`, better: "high" },
    ],
  },
  {
    title: "Display",
    specs: [
      { key: "display", label: "Screen size", value: (s) => num(s.display), format: (v) => `${v}"` },
      { key: "refresh", label: "Refresh rate", value: (s) => num(s.refresh), format: (v) => `${v} Hz`, better: "high" },
    ],
  },
  {
    title: "Camera",
    specs: [
      { key: "rear", label: "Main camera", value: (s) => num(s.camera?.rear), format: (v) => `${v} MP`, better: "high" },
      { key: "front", label: "Selfie camera", value: (s) => num(s.camera?.front), format: (v) => `${v} MP`, better: "high" },
    ],
  },
  {
    title: "Battery",
    specs: [
      { key: "battery", label: "Battery", value: (s) => num(s.battery), format: (v) => `${v.toLocaleString("en-US")} mAh`, better: "high" },
      { key: "charging", label: "Charging", value: (s) => num(s.charging), format: (v) => `${v} W`, better: "high" },
    ],
  },
  {
    title: "Build and software",
    specs: [
      { key: "weight", label: "Weight", value: (s) => num(s.weight), format: (v) => `${v} g`, better: "low" },
      { key: "network", label: "Network", value: (s) => s.network, format: (v) => v },
      { key: "os", label: "Software", value: (s) => s.os, format: (v) => v },
    ],
  },
];

export const ALL_SPECS = SPEC_GROUPS.flatMap((g) => g.specs);

export const specText = (spec, specs = {}) => {
  const v = spec.value(specs);
  return v === undefined || Number.isNaN(v) ? "—" : spec.format(v);
};

// Indexes of the winning values in `values` (ties all win; none if all equal
// or fewer than two values are known).
export function winners(values, better) {
  if (!better) return [];
  const known = values.filter((v) => typeof v === "number" && !Number.isNaN(v));
  if (known.length < 2) return [];
  const best = better === "high" ? Math.max(...known) : Math.min(...known);
  if (known.every((v) => v === best)) return [];
  return values.flatMap((v, i) => (v === best ? [i] : []));
}

// Flip phones and foldables, told apart by name (the catalog has no form field).
export const isFoldable = (product) => /\b(fold|flip|razr)/i.test(product?.name || "");
