// ============================================================
// Athens Global Prime Tour and Travels
// Fill these in with your real details.
// ============================================================
const CONTACT_EMAIL = "athensglobaltourandtravels@gmail.com";
const WHATSAPP_NUMBER = "256768913348";   // Uganda +256. For Kenya use 254756774113
const PHONE_NUMBER = "+256 768 913 348";

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// WhatsApp: every button marked data-whatsapp opens a chat with a ready-made message,
// and a floating chat button appears on every page once WHATSAPP_NUMBER is set.
const WHATSAPP_MESSAGE = "Hello Athens Global Prime Tour and Travels, I would like to plan a trip.";
if (WHATSAPP_NUMBER) {
  const waLink = "https://wa.me/" + WHATSAPP_NUMBER.replace(/\D/g, "") + "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);

  document.querySelectorAll("[data-whatsapp]").forEach((el) => {
    el.href = waLink;
    el.target = "_blank";
    el.rel = "noopener";
  });

  if (document.body.dataset.page !== "admin") {
    const fab = document.createElement("a");
    fab.className = "wa-float";
    fab.href = waLink;
    fab.target = "_blank";
    fab.rel = "noopener";
    fab.setAttribute("aria-label", "Chat with us on WhatsApp");
    fab.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8L4 20z"/><path d="M9 9.5c.3 2.3 2.7 4.7 5 5l1.2-1.3-1.8-1-.8.6c-.9-.4-1.6-1.1-2-2l.6-.8-1-1.8L9 9.5z"/></svg>';
    document.body.appendChild(fab);
  }
}
document.querySelectorAll("[data-phone]").forEach((el) => {
  if (PHONE_NUMBER) {
    el.href = "tel:" + PHONE_NUMBER.replace(/\s+/g, "");
    el.textContent = "Call " + PHONE_NUMBER;
  }
});

// Home page search bar: sends the visitor to the contact page with the message pre-filled
const searchForm = document.getElementById("search-form");
if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const dest = document.getElementById("f-dest").value;
    const date = document.getElementById("f-date").value;
    const pax = document.getElementById("f-pax").value;
    const parts = ["I am interested in " + dest];
    if (date) parts.push("travelling around " + date);
    if (pax) parts.push("for " + pax + " traveller(s)");
    window.location.href = "contact.html?msg=" + encodeURIComponent(parts.join(", ") + ".");
  });
}

// Contact page: pre-fill the message from the link, and handle the form
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const prefill = new URLSearchParams(window.location.search).get("msg");
  if (prefill) document.getElementById("c-msg").value = prefill;

  // If login/database is set up (js/firebase-config.js), the enquiry is saved
  // there and shows in the admin page. Otherwise it opens the visitor's
  // email app with the message ready to send.
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name").value.trim();
    const email = document.getElementById("c-email").value.trim();
    const phone = document.getElementById("c-phone").value.trim();
    const msg = document.getElementById("c-msg").value.trim();
    const status = document.getElementById("form-status");

    if (window.AGP && window.AGP.ready) {
      status.className = "form-status";
      status.textContent = "Sending...";
      try {
        await window.AGP.saveEnquiry({ name, email, phone, message: msg });
        status.className = "form-status ok";
        status.textContent = "Thank you! We received your request and will reply soon.";
        contactForm.reset();
      } catch (err) {
        console.error(err);
        status.className = "form-status err";
        status.textContent = "Sorry, we could not send that. Please try again or contact us directly.";
      }
      return;
    }

    if (!CONTACT_EMAIL) {
      alert("Set CONTACT_EMAIL in js/main.js to receive enquiries.");
      return;
    }
    const subject = encodeURIComponent("Trip enquiry from " + name);
    const body = encodeURIComponent(
      msg + "\n\nName: " + name + "\nEmail: " + email + (phone ? "\nPhone: " + phone : "")
    );
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
  });
}

// Tours page: filter cards by destination and type
const tourGrid = document.getElementById("tour-grid");
if (tourGrid) {
  const selects = document.querySelectorAll("[data-filter]");
  const empty = document.getElementById("tour-empty");
  const apply = () => {
    const wanted = {};
    selects.forEach((s) => { wanted[s.dataset.filter] = s.value; });
    let shown = 0;
    tourGrid.querySelectorAll(".tour").forEach((card) => {
      const ok = Object.keys(wanted).every(
        (key) => wanted[key] === "all" || card.dataset[key] === wanted[key]
      );
      card.hidden = !ok;
      if (ok) shown++;
    });
    empty.classList.toggle("show", shown === 0);
  };
  selects.forEach((s) => s.addEventListener("change", apply));
}
