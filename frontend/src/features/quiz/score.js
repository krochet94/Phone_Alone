// "Find my phone": ranks the catalog against four answers. Pure functions, no
// React, so the rules are easy to test and to read.
import { isFoldable } from "../../lib/specs";

export const QUESTIONS = [
  {
    key: "budget",
    title: "What is your budget?",
    options: [
      { value: "250", label: "Under $250", hint: "Solid basics" },
      { value: "600", label: "Under $600", hint: "The sweet spot" },
      { value: "1100", label: "Under $1,100", hint: "Near flagship" },
      { value: "any", label: "No limit", hint: "Show me the best" },
    ],
  },
  {
    key: "priority",
    title: "What matters most?",
    options: [
      { value: "camera", label: "Camera", hint: "Photos and video" },
      { value: "battery", label: "Battery", hint: "Lasts all day and more" },
      { value: "speed", label: "Speed", hint: "Games and multitasking" },
      { value: "compact", label: "Compact", hint: "Light, easy in one hand" },
      { value: "foldable", label: "Foldable", hint: "Flips or folds in half" },
    ],
  },
  {
    key: "size",
    title: "What screen size do you like?",
    options: [
      { value: "small", label: "Small", hint: 'Up to 6.3"' },
      { value: "medium", label: "Medium", hint: '6.4" to 6.7"' },
      { value: "large", label: "Large", hint: 'Over 6.7"' },
      { value: "any", label: "Any size", hint: "Not fussy" },
    ],
  },
  {
    key: "brand",
    title: "Any favourite brand?",
    // Options come from the catalog (see brandOptions).
    options: [],
  },
];

export const ANY = "any";

export const brandOptions = (products) => [
  { value: ANY, label: "No preference", hint: "Surprise me" },
  ...[...new Set(products.map((p) => p.brand))].sort().map((b) => ({ value: b, label: b })),
];

export const isComplete = (answers) => QUESTIONS.every((q) => answers[q.key]);

const SIZES = { small: [0, 6.3], medium: [6.4, 6.75], large: [6.76, Infinity] };

const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// Scales a value to 0..1 against the catalog's lowest and highest.
function scaler(products, pick) {
  const values = products.map(pick);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return (p) => (hi === lo ? 0.5 : (pick(p) - lo) / (hi - lo));
}

function priorityScores(products) {
  const s = (pick) => scaler(products, pick);
  const rear = s((p) => n(p.specs?.camera?.rear));
  const front = s((p) => n(p.specs?.camera?.front));
  const price = s((p) => n(p.price)); // flagship chips and lenses track price
  const battery = s((p) => n(p.specs?.battery));
  const charging = s((p) => n(p.specs?.charging));
  const memory = s((p) => n(p.specs?.memory));
  const refresh = s((p) => n(p.specs?.refresh));
  const display = s((p) => n(p.specs?.display));
  const weight = s((p) => n(p.specs?.weight));
  return {
    camera: (p) => 0.4 * rear(p) + 0.4 * price(p) + 0.2 * front(p),
    battery: (p) => 0.7 * battery(p) + 0.3 * charging(p),
    speed: (p) => 0.4 * memory(p) + 0.2 * refresh(p) + 0.4 * price(p),
    compact: (p) => (isFoldable(p) && /flip|razr/i.test(p.name) ? 0.9 : 0.6 * (1 - display(p)) + 0.4 * (1 - weight(p))),
    foldable: (p) => (isFoldable(p) ? 1 : 0),
  };
}

function reasons(p, answers, budget) {
  const s = p.specs || {};
  const out = [];
  if (budget !== Infinity && p.price <= budget) out.push("Within your budget");
  if (answers.priority === "camera") out.push(`${s.camera?.rear} MP main camera`);
  if (answers.priority === "battery") out.push(`${n(s.battery).toLocaleString("en-US")} mAh battery, ${s.charging} W charging`);
  if (answers.priority === "speed") out.push(`${s.processor}, ${s.memory} GB RAM`);
  if (answers.priority === "compact") out.push(`${s.display}" screen, ${s.weight} g`);
  if (isFoldable(p)) out.push(/flip|razr/i.test(p.name) ? "Flips shut to pocket size" : "Folds open into a tablet");
  if (answers.brand && answers.brand !== ANY && p.brand === answers.brand) out.push(`Made by ${p.brand}`);
  return out;
}

// Top `limit` matches: { product, match (0-100), reasons, overBudget }.
// Phones over budget only fill in when too few fit it.
export function findPhones(products, answers, limit = 3) {
  if (!products.length) return [];
  const budget = answers.budget === ANY ? Infinity : n(answers.budget);
  const fit = priorityScores(products)[answers.priority] || (() => 0);
  const [min, max] = SIZES[answers.size] || [0, Infinity];

  const scored = products.map((p) => {
    const display = n(p.specs?.display);
    const size = answers.size === ANY || (display >= min && display <= max) ? 1 : 0;
    const brand = answers.brand === ANY || p.brand === answers.brand ? 1 : 0;
    const score = 60 * fit(p) + 20 * size + 10 * brand + 10 * (n(p.rating) / 5);
    return { product: p, match: Math.round(score), reasons: reasons(p, answers, budget), overBudget: p.price > budget };
  });

  const byScore = (a, b) => b.match - a.match || a.product.price - b.product.price;
  const inBudget = scored.filter((r) => !r.overBudget).sort(byScore);
  const over = scored.filter((r) => r.overBudget).sort((a, b) => a.product.price - b.product.price || byScore(a, b));
  return [...inBudget, ...over].slice(0, limit);
}
