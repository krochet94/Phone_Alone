// Converts Firestore values to plain JSON (Timestamps become ISO strings) and
// exposes the document id as `_id`, the shape the React client already uses.
function toPlain(value) {
  if (value === null || value === undefined) return value;
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(toPlain);
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [key, toPlain(v)])
    );
  }
  return value;
}

const serializeDoc = (snap) => ({ _id: snap.id, ...toPlain(snap.data()) });

module.exports = { toPlain, serializeDoc };
