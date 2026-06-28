/* ================================================================
   HydroLink Ghana — main.js
   All interactive behaviour for the prototype website.
   ================================================================ */

/* ─── NAV: add shadow on scroll ─────────────────────────────── */
window.addEventListener('scroll', () => {
  document.getElementById('main-nav')
    .classList.toggle('scrolled', window.scrollY > 40);

  // Close drawer when user scrolls (they picked a section)
  if (drawerOpen) closeDrawer();
});

/* ─── MOBILE NAV DRAWER ──────────────────────────────────────── */
let drawerOpen = false;

function toggleDrawer() {
  drawerOpen ? closeDrawer() : openDrawer();
}

function openDrawer() {
  drawerOpen = true;
  document.getElementById('nav-drawer').classList.add('open');
  document.getElementById('hamburger').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  drawerOpen = false;
  document.getElementById('nav-drawer').classList.remove('open');
  document.getElementById('hamburger').classList.remove('active');
  document.body.style.overflow = '';
}

// Close drawer when tapping outside it
document.addEventListener('click', (e) => {
  if (!drawerOpen) return;
  const drawer = document.getElementById('nav-drawer');
  const burger = document.getElementById('hamburger');
  if (!drawer.contains(e.target) && !burger.contains(e.target)) closeDrawer();
});

// Close drawer on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDrawer();
});

window.toggleDrawer = toggleDrawer;
window.closeDrawer  = closeDrawer;

/* ─── SCROLL-TRIGGERED FADE-IN ───────────────────────────────── */
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));

/* ─── PRICE CALCULATOR ───────────────────────────────────────── */
const RATE_PER_GAL    = 0.20;  // GHS per gallon (water cost)
const LOGISTICS_FLAT  = 5;     // GHS flat dispatch fee
const LOGISTICS_PER_KM = 1.5; // GHS per km distance charge
const DISTANCES = {            // estimated km from central depot
  adenta:   1.2,
  madina:   2.0,
  dome:     2.8,
  ashaley:  1.8,
  eastlegon: 3.2
};

function updatePrice() {
  const vol  = parseInt(document.getElementById('volume-select').value);
  const area = document.getElementById('area-select').value;

  if (!area) {
    document.getElementById('total-cost').textContent = '—';
    return;
  }

  const dist      = DISTANCES[area] || 2;
  const waterCost = (vol * RATE_PER_GAL).toFixed(2);
  const logistics = (LOGISTICS_FLAT + dist * LOGISTICS_PER_KM).toFixed(2);
  const subtotal  = parseFloat(waterCost) + parseFloat(logistics);
  const platform  = (subtotal * 0.15).toFixed(2);
  const total     = (subtotal + parseFloat(platform)).toFixed(2);

  document.getElementById('water-cost').textContent    = 'GHS ' + waterCost;
  document.getElementById('logistics-cost').textContent = 'GHS ' + logistics;
  document.getElementById('platform-fee').textContent   = 'GHS ' + platform;
  document.getElementById('total-cost').textContent     = 'GHS ' + total;
}

// Expose so inline onchange attributes can call it
window.updatePrice = updatePrice;

/* ─── ORDER MODAL ────────────────────────────────────────────── */
function openModal() {
  document.getElementById('order-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
window.openModal = openModal;

function closeModal() {
  document.getElementById('order-modal').classList.remove('open');
  document.body.style.overflow = '';
  // Reset form back to its default state after animation completes
  setTimeout(() => {
    document.getElementById('order-form-content').style.display = 'block';
    document.getElementById('order-success').style.display      = 'none';
  }, 400);
}
window.closeModal = closeModal;

function submitOrder() {
  const momo = document.getElementById('momo-number').value.trim();
  const area = document.getElementById('area-select').value;

  if (!area || !momo) {
    alert('Please fill in your area and MoMo number.');
    return;
  }

  document.getElementById('order-form-content').style.display = 'none';
  document.getElementById('order-success').style.display      = 'block';
}
window.submitOrder = submitOrder;

/* ─── SUPPLIER MODAL ─────────────────────────────────────────── */
function openSupplierModal() {
  document.getElementById('supplier-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
window.openSupplierModal = openSupplierModal;

function closeSupplierModal() {
  document.getElementById('supplier-modal').classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => {
    document.getElementById('supplier-form-content').style.display = 'block';
    document.getElementById('supplier-success').style.display      = 'none';
  }, 400);
}
window.closeSupplierModal = closeSupplierModal;

function submitSupplier() {
  document.getElementById('supplier-form-content').style.display = 'none';
  document.getElementById('supplier-success').style.display      = 'block';
}
window.submitSupplier = submitSupplier;

/* Close any modal by clicking the dark overlay backdrop */
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function (e) {
    if (e.target === this) {
      closeModal();
      closeSupplierModal();
    }
  });
});

/* ─── USSD SIMULATOR ─────────────────────────────────────────── */
const ussdFlows = {
  start: `Welcome to HydroLink Ghana
Water delivered to your door.

1. Order Water
2. Track My Order
3. Become a Supplier
4. Help / Contact Us

Enter choice:`,

  '1': `ORDER WATER
─────────────
Your area detected: Madina
Nearby suppliers: 3 available

Select volume:
1. 50 gallons  – GHS 14
2. 100 gallons – GHS 26
3. 200 gallons – GHS 50

Enter choice:`,

  '1_1': `CONFIRM ORDER
─────────────
50 gallons · GHS 14
Supplier: Ama's Borehole (1.2km)
Delivery: ~40 min

Payment: MTN MoMo
1. Confirm & Lock Escrow
2. Cancel

Enter choice:`,

  '1_1_1': `✓ ORDER CONFIRMED
─────────────────
Escrow locked: GHS 14
Courier dispatched.
ETA: 38 minutes

SMS confirmation sent.
Tracking: hydro.link/track

0. Back to Menu`,

  '1_2': `CONFIRM ORDER
─────────────
100 gallons · GHS 26
Supplier: Ama's Borehole (1.2km)
Delivery: ~40 min

1. Confirm & Lock Escrow
2. Cancel

Enter choice:`,

  '1_2_1': `✓ ORDER CONFIRMED
─────────────────
Escrow locked: GHS 26
Courier dispatched.
ETA: 40 minutes

SMS confirmation sent.
Tracking: hydro.link/track

0. Back to Menu`,

  '1_3': `CONFIRM ORDER
─────────────
200 gallons · GHS 50
Supplier: Kofi Polytank (2.4km)
Delivery: ~45 min

1. Confirm & Lock Escrow
2. Cancel

Enter choice:`,

  '1_3_1': `✓ ORDER CONFIRMED
─────────────────
Escrow locked: GHS 50
Courier dispatched.
ETA: 44 minutes

SMS confirmation sent.
Tracking: hydro.link/track

0. Back to Menu`,

  '2': `TRACK ORDER
─────────────
Last Order: #HL-2847
Status: COURIER EN ROUTE
ETA: 12 minutes
Driver: Kwame A. ★4.8

Live SMS updates active.

0. Back to Menu
Enter choice:`,

  '3': `BECOME A SUPPLIER
─────────────────
Earn from your water storage
during rationing cycles.

Requirements:
- Polytank/Borehole 2000+ gal
- Water lab clearance cert
- MoMo account

1. Register Now
0. Back to Menu

Enter choice:`,

  '3_1': `SUPPLIER REGISTRATION
─────────────────────
Reply with your:
1. Full Name
2. Community / Location
3. Tank Size (gallons)
4. MoMo Number

Or call: 0800-HYDRO-GH

A field agent will contact
you within 24 hours.

0. Back to Menu`,

  '4': `HELP & CONTACT
─────────────
Hotline: 0800-HYDRO-GH
SMS: Text HELP to 1234
Hours: 6am – 10pm daily

Common issues:
1. Payment not released
2. Order not arrived
3. Report water quality

Enter choice:`,

  '4_1': `PAYMENT HELP
────────────
Payments release automatically
when the buyer scans the
delivery QR code.

If not released after 2 hrs:
Call 0800-HYDRO-GH

0. Back to Menu`,

  '4_2': `ORDER DELAY HELP
────────────────
If your order hasn't arrived:
- Check your tracking SMS
- Call courier directly (SMS)
- Call 0800-HYDRO-GH

Escrow is safe until resolved.

0. Back to Menu`,

  '4_3': `REPORT WATER QUALITY
────────────────────
Your report helps keep
the network safe.

Text: QUALITY [order#]
[issue description]
to 1234

Or call: 0800-HYDRO-GH

Seller will be investigated.

0. Back to Menu`,

  '0': 'start'
};

let ussdPath = [];

function handleUSSD() {
  const inputEl = document.getElementById('ussd-input');
  const input   = inputEl.value.trim();
  if (!input) return;

  let next;

  if (input === '0') {
    // Always go back to main menu on 0
    ussdPath = [];
    next = ussdFlows['start'];
  } else {
    // Build the lookup key from current path + new input
    const key = ussdPath.length === 0
      ? input
      : ussdPath.join('_') + '_' + input;

    next = ussdFlows[key];

    if (next === 'start') {
      ussdPath = [];
      next = ussdFlows['start'];
    } else if (next) {
      ussdPath.push(input);
    } else {
      next = `Invalid entry: "${input}"\nPlease try again.\n\n0. Back to Menu`;
    }
  }

  document.getElementById('ussd-text').textContent = next;
  inputEl.value = '';
  inputEl.focus();
}
window.handleUSSD = handleUSSD;

// Allow Enter key to send USSD input
document.addEventListener('DOMContentLoaded', () => {
  const ussdInput = document.getElementById('ussd-input');
  if (ussdInput) {
    ussdInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleUSSD();
    });
  }

  // Initialise the price calculator display
  updatePrice();
});
