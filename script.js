document.addEventListener("DOMContentLoaded", () => {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  if (burger && nav) {
    burger.addEventListener("click", () => {
      nav.classList.toggle("is-open");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
      });
    });
  }

  // Переключение вкладок Автопарка (Тягачи / Полуприцепы / Водители)
  const fleetTabs = document.querySelectorAll(".fleet-tab");
  const fleetPanes = document.querySelectorAll(".fleet-pane");

  function activateFleetTab(tabName) {
    fleetTabs.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    fleetPanes.forEach((pane) => {
      pane.classList.toggle("is-active", pane.id === `tab-${tabName}`);
    });
  }

  fleetTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateFleetTab(btn.dataset.tab);
    });
  });

  document.querySelectorAll("[data-open-tab]").forEach((link) => {
    link.addEventListener("click", () => {
      activateFleetTab(link.dataset.openTab);
    });
  });

  // Плавное появление блоков при прокрутке
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  function handleFormSubmit(formId, noteId) {
    const form = document.getElementById(formId);
    const note = document.getElementById(noteId);
    if (!form || !note) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const from = (data.get("from") || "").toString().trim();
      const to = (data.get("to") || "").toString().trim();
      const cargo = (data.get("cargo") || "").toString().trim();
      const phone = (data.get("phone") || "").toString().trim();
      const truckType = (data.get("truckType") || "").toString().trim();
      const name = (data.get("name") || "").toString().trim();
      const comment = (data.get("comment") || "").toString().trim();

      const lines = [
        `Маршрут: ${from} — ${to}`,
        truckType ? `Транспорт: ${truckType}` : null,
        `Груз: ${cargo}`,
        name ? `Контакт: ${name}` : null,
        `Телефон / MAX: ${phone}`,
        comment ? `Комментарий: ${comment}` : null,
      ].filter(Boolean);

      const subject = encodeURIComponent(`Заявка на перевозку: ${from} — ${to}`);
      const body = encodeURIComponent(lines.join("\n"));

      note.innerHTML =
        `Заявка сформирована! Отправьте её на ` +
        `<a href="mailto:info@star-co.ltd?subject=${subject}&body=${body}" style="text-decoration:underline;color:#fff;">info@star-co.ltd</a> ` +
        `или свяжитесь по номеру <strong>89515541238</strong> (MAX).`;

      form.reset();
    });
  }

  handleFormSubmit("quickForm", "quickFormNote");
  handleFormSubmit("mainForm", "mainFormNote");
});
