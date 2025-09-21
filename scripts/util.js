// scripts/util.js
function formatDateInputLocal(dateStr) {
  // return readable format for display
  const d = new Date(dateStr);
  return d.toLocaleString();
}

export { formatDateInputLocal };
