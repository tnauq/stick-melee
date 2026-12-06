// Stick Melee UI helpers (M2-ENG-01 continuing)
export function refreshMenu() {
  // menu refresh
}

export function show(id, on) {
  const el = document.getElementById(id);
  if (el && el.classList) el.classList.toggle('hidden', !on);
}

export function bindTap(id, fn) {
  // bind tap
}
