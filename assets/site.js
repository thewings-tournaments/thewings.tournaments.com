
(() => {
  const menu = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menu.setAttribute("aria-expanded", String(open));
      menu.textContent = open ? "Close ×" : "Menu +";
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        menu.setAttribute("aria-expanded", "false");
        menu.textContent = "Menu +";
      }
    });
  }
  document.querySelectorAll("[data-year]").forEach(node => node.textContent = new Date().getFullYear());

  const form = document.querySelector("#registration");
  if (form) {
    const eventSelect = form.querySelector("#tournament");
    const formatSelect = form.querySelector("#format");
    const eventFormats = {
      "BR Solo":"Solo",
      "BR Duo":"Duo",
      "BR Squad":"Squad",
      "Clash Squad":"Squad"
    };
    if (eventSelect && formatSelect) {
      eventSelect.addEventListener("change", () => {
        const mapped = eventFormats[eventSelect.value];
        if (mapped) formatSelect.value = mapped;
      });
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      const error = document.querySelector("#form-error");
      const data = Object.fromEntries(new FormData(form).entries());
      const uid = String(data.uid || "").trim();
      const phone = String(data.whatsapp || "").trim();
      const format = String(data.format || "");
      const members = String(data.members || "").trim();
      const email = String(data.email || "").trim();
      const showError = message => {
        error.textContent = message;
        error.style.display = "block";
        error.scrollIntoView({behavior:"smooth",block:"center"});
      };
      error.style.display = "none";
      if (!data.tournament) return showError("Choose the tournament format you are interested in.");
      if (!format) return showError("Select your team format.");
      if (!String(data.ign || "").trim()) return showError("Enter your Free Fire in-game name.");
      if (!/^[0-9]{6,15}$/.test(uid)) return showError("Enter a valid Free Fire UID containing 6 to 15 digits.");
      if (phone.replace(/[^\d]/g,"").length < 8) return showError("Enter a valid WhatsApp contact number.");
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError("Enter a valid email address, or leave the email field blank.");
      if (eventFormats[data.tournament] && eventFormats[data.tournament] !== format) return showError("The selected team format does not match the tournament format.");
      if (format === "Solo" && members) return showError("For Solo interest, leave teammate details blank.");
      if ((format === "Duo" || format === "Squad") && !members) return showError("Add your teammate details for Duo or Squad interest.");
      const record = {...data, submittedAt:new Date().toISOString(), previewOnly:true};
      try {
        sessionStorage.setItem("wingsApplication", JSON.stringify(record));
      } catch (err) {
        return showError("This browser could not keep a local preview. Please allow session storage and try again.");
      }
      window.location.href = "thank-you.html";
    });
  }

  const ref = document.querySelector("[data-application-ref]");
  if (ref) {
    let record = null;
    try { record = JSON.parse(sessionStorage.getItem("wingsApplication") || "null"); } catch (err) {}
    if (record) {
      ref.textContent = [record.tournament, record.ign, "UID " + record.uid].filter(Boolean).join(" · ");
      const message = document.querySelector("[data-application-message]");
      if (message) message.textContent = "Your details are available in this browser tab as a local preview. They have not been sent to the tournament organisers, and this is not an official tournament confirmation.";
    } else {
      ref.textContent = "No application preview found in this browser session.";
    }
  }
})();
