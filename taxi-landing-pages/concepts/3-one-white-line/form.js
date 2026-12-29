// The booking form: same questions and rules in all three prototypes. No price is made up here.
const day = (n) => { const d = new Date(Date.now() + n * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export function bookingForm(form, { onTrip = () => {}, onInput = () => {} } = {}) {
  const f = form.elements, note = form.querySelector('[role=status]');
  for (const n of ['date', 'returnDate']) { f[n].min = day(0); f[n].max = day(180); }
  // a list, because the browser's own time field shows 24 hours on some computers
  const times = Array.from({ length: 48 }, (_, i) => { const h = i >> 1, m = i % 2 ? '30' : '00'; return new Option(`${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`, `${String(h).padStart(2, '0')}:${m}`); });
  for (const n of ['time', 'returnTime']) f[n].append(...times.map((o) => o.cloneNode(true)));
  f.date.value = day(1); f.returnDate.value = day(3); f.time.value = '09:00'; f.returnTime.value = '18:00';
  const trip = () => form.querySelector('[name=trip]:checked').value;
  const show = () => {
    const t = trip(); form.dataset.trip = t;
    for (const el of form.querySelectorAll('[data-for]')) { const on = el.dataset.for.split(' ').includes(t); el.hidden = !on; for (const i of el.querySelectorAll('input,select')) i.disabled = !on; }
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'trip') { show(); onTrip(trip()); } });
  form.addEventListener('input', () => { note.textContent = ''; onInput(f); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = ['from', 'to'].map((n) => f[n]).find((i) => !i.disabled && !i.value.trim());
    for (const n of ['from', 'to']) f[n].removeAttribute('aria-invalid');
    if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); note.textContent = bad.name === 'from' ? 'Please enter the pickup place.' : 'Please enter the drop place.'; return; }
    note.textContent = `Prototype: the prices for ${f.from.value}${f.to.disabled ? '' : ' to ' + f.to.value} open here.`;
    form.dispatchEvent(new CustomEvent('booked'));
  });
  show(); return { trip, values: f };
}
