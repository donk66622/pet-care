const STORAGE_KEY = "petCareBookings";

const form = document.querySelector("#bookingForm");
const note = document.querySelector("#formNote");
const dateInput = form?.querySelector('input[type="date"]');
const bookingSection = document.querySelector("#booking");
const serviceSelect = form?.querySelector('select[name="service"]');
const choiceCards = document.querySelectorAll("[data-choice]");

function getTodayValue() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function readBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveBooking(booking) {
  const bookings = readBookings();
  bookings.unshift(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function createBooking(data) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: data.get("name") || "未填写",
    phone: data.get("phone") || "未填写",
    pet: data.get("pet") || "未选择",
    service: data.get("service") || "未选择",
    date: data.get("date") || "未选择",
    time: data.get("time") || "未选择",
    message: data.get("message") || "",
    status: "confirmed",
    createdAt: new Date().toISOString()
  };
}

function showSavedMessage(name) {
  note.replaceChildren();
  note.append(`${name}，预约信息已保存。可前往 `);

  const link = document.createElement("a");
  link.href = "/profile/";
  link.textContent = "个人主页";

  note.append(link, " 查看或取消预约。");
}

if (form && note && dateInput) {
  dateInput.min = getTodayValue();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const booking = createBooking(data);

    saveBooking(booking);
    showSavedMessage(booking.name);
    form.reset();
    dateInput.min = getTodayValue();
  });
}

function chooseService(card) {
  const serviceName = card.dataset.choice;

  if (!serviceName || !serviceSelect || !bookingSection || !note) {
    return;
  }

  serviceSelect.value = serviceName;
  choiceCards.forEach((choiceCard) => {
    const isSelected = choiceCard === card;
    choiceCard.classList.toggle("selected", isSelected);
    choiceCard.setAttribute("aria-pressed", String(isSelected));
  });

  bookingSection.scrollIntoView({ behavior: "smooth", block: "start" });
  note.textContent = `已为你选择「${serviceName}」，请继续填写预约信息。`;
  window.setTimeout(() => serviceSelect.focus(), 450);
}

choiceCards.forEach((card) => {
  card.addEventListener("click", () => chooseService(card));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      chooseService(card);
    }
  });
});
