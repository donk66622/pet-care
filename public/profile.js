const STORAGE_KEY = "petCareBookings";

const appointmentList = document.querySelector("#appointmentList");
const emptyState = document.querySelector("#emptyState");
const totalBookings = document.querySelector("#totalBookings");
const activeBookings = document.querySelector("#activeBookings");
const cancelledBookings = document.querySelector("#cancelledBookings");

function readBookings() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function normalizeBooking(booking, index) {
  return {
    id: booking.id || `legacy-${index}`,
    name: booking.name || "未填写",
    phone: booking.phone || "未填写",
    pet: booking.pet || "未选择",
    service: booking.service || "未选择项目",
    date: booking.date || "未选择",
    time: booking.time || "未选择",
    message: booking.message || "",
    status: booking.status === "cancelled" ? "cancelled" : "confirmed",
    createdAt: booking.createdAt || ""
  };
}

function formatCreatedAt(value) {
  if (!value) {
    return "未知时间";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "未知时间";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function createDetail(label, value) {
  const item = document.createElement("div");
  item.className = "appointment-detail";

  const title = document.createElement("span");
  title.textContent = label;

  const content = document.createElement("strong");
  content.textContent = value || "未填写";

  item.append(title, content);
  return item;
}

function cancelBooking(id) {
  const bookings = readBookings().map((booking, index) => {
    const normalized = normalizeBooking(booking, index);

    if (normalized.id !== id || normalized.status === "cancelled") {
      return normalized;
    }

    return {
      ...normalized,
      status: "cancelled",
      cancelledAt: new Date().toISOString()
    };
  });

  writeBookings(bookings);
  render();
}

function renderBooking(rawBooking, index) {
  const booking = normalizeBooking(rawBooking, index);
  const isCancelled = booking.status === "cancelled";
  const card = document.createElement("article");
  card.className = `appointment-card ${isCancelled ? "cancelled" : ""}`;

  const head = document.createElement("div");
  head.className = "appointment-head";

  const titleGroup = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = booking.service;
  const created = document.createElement("p");
  created.textContent = `提交于 ${formatCreatedAt(booking.createdAt)}`;
  titleGroup.append(title, created);

  const status = document.createElement("span");
  status.className = `status-pill ${isCancelled ? "cancelled" : ""}`;
  status.textContent = isCancelled ? "已取消" : "待确认";

  head.append(titleGroup, status);

  const details = document.createElement("div");
  details.className = "appointment-details";
  details.append(
    createDetail("预约日期", booking.date),
    createDetail("偏好时段", booking.time),
    createDetail("宠物类型", booking.pet),
    createDetail("主人称呼", booking.name),
    createDetail("联系电话", booking.phone),
    createDetail("宠物情况", booking.message || "无备注")
  );

  const actions = document.createElement("div");
  actions.className = "appointment-actions";

  const cancelButton = document.createElement("button");
  cancelButton.className = "btn secondary";
  cancelButton.type = "button";
  cancelButton.textContent = isCancelled ? "已取消" : "取消预约";
  cancelButton.disabled = isCancelled;
  cancelButton.addEventListener("click", () => cancelBooking(booking.id));

  actions.append(cancelButton);
  card.append(head, details, actions);
  return card;
}

function render() {
  if (!appointmentList || !emptyState || !totalBookings || !activeBookings || !cancelledBookings) {
    return;
  }

  const bookings = readBookings().map(normalizeBooking);
  const active = bookings.filter((booking) => booking.status !== "cancelled");
  const cancelled = bookings.filter((booking) => booking.status === "cancelled");

  totalBookings.textContent = bookings.length;
  activeBookings.textContent = active.length;
  cancelledBookings.textContent = cancelled.length;

  appointmentList.replaceChildren();
  emptyState.hidden = active.length > 0;

  bookings.forEach((booking, index) => {
    appointmentList.append(renderBooking(booking, index));
  });
}

render();
