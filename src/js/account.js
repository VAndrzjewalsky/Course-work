const accountGuest = document.querySelector("#account-guest");
const accountPanel = document.querySelector("#account-panel");
const accountTabs = {
    orders: document.querySelector("#tab-orders"),
    account: document.querySelector("#tab-account")
};
const accountMenuLinks = document.querySelectorAll(".account__menu-link");

const ACCOUNT_AUTH_KEY = "bloodraze-auth";
const ACCOUNT_PROFILE_KEY = "bloodraze-profile";
const ACCOUNT_ORDERS_KEY = "bloodraze-orders";

const orderStatuses = {
    new: "Оформлен",
    processing: "В обработке",
    shipped: "Отправлен",
    delivered: "Доставлен",
    cancelled: "Отменён"
};

const activeOrderStatuses = ["new", "processing", "shipped"];

function isAuthorized() {
    return localStorage.getItem(ACCOUNT_AUTH_KEY) === "1";
}

function renderAuthState() {
    const authorized = isAuthorized();
    accountGuest.classList.toggle("is-visible", !authorized);
    accountPanel.classList.toggle("is-visible", authorized);
}

document.querySelector("#login-button").addEventListener("click", () => {
    localStorage.setItem(ACCOUNT_AUTH_KEY, "1");
    renderAuthState();
    showAccountTab();
});

document.querySelector("#logout-button").addEventListener("click", () => {
    localStorage.removeItem(ACCOUNT_AUTH_KEY);
    renderAuthState();
});

function showAccountTab() {
    const name = location.hash === "#account" ? "account" : "orders";

    Object.entries(accountTabs).forEach(([key, tab]) => {
        tab.classList.toggle("is-active", key === name);
    });

    accountMenuLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.tab === name);
    });
}

window.addEventListener("hashchange", showAccountTab);

function loadOrders() {
    try {
        const saved = JSON.parse(localStorage.getItem(ACCOUNT_ORDERS_KEY));
        if (Array.isArray(saved)) return saved;
    } catch (error) {}
    return accountDemoOrders;
}

function formatMoney(value) {
    return `${value.toLocaleString("ru-RU")} ₽`;
}

function formatOrderDate(value) {
    return new Date(value).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function orderHtml(order) {
    const items = order.items
        .map((item) => `<li>${item.title} × ${item.qty}</li>`)
        .join("");

        return `
        <article class="order">
            <div class="order__head">
                <div>
                    <h3 class="order__id">Заказ ${order.id}</h3>
                    <p class="order__date">${formatOrderDate(order.date)}</p>
                </div>
                <span class="order__status order__status--${order.status}">${orderStatuses[order.status]}</span>
            </div>
            <ul class="order__items">${items}</ul>
            ${order.address ? `<p class="order__address">Адрес доставки: ${order.address}</p>` : ""}
            <p class="order__total">Итого: <strong>${formatMoney(order.total)}</strong></p>
        </article>`;
}

function renderOrders() {
    const orders = loadOrders()
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    const current = orders.filter((o) => activeOrderStatuses.includes(o.status));

    document.querySelector("#current-orders").innerHTML = current.length
        ? current.map(orderHtml).join("")
        : `<p class="account-empty">Текущих заказов нет.</p>`;

    document.querySelector("#all-orders").innerHTML = orders.length
        ? orders.map(orderHtml).join("")
        : `<p class="account-empty">Вы ещё ничего не заказывали.</p>`;
}

const profileForm = document.querySelector("#profile-form");
const profileMessage = document.querySelector("#profile-message");

function loadProfile() {
    try {
        const profile = JSON.parse(localStorage.getItem(ACCOUNT_PROFILE_KEY)) || {};
        profileForm.fullName.value = profile.fullName || "";
        profileForm.email.value = profile.email || "";
        profileForm.address.value = profile.address || "";
    } catch (error) {}
}

profileForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const profile = {
        fullName: profileForm.fullName.value.trim(),
        email: profileForm.email.value.trim(),
        address: profileForm.address.value.trim()
    };

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email);

    if (!profile.fullName || !profile.address || !emailOk) {
        profileMessage.textContent = "Заполните все поля и проверьте адрес почты.";
        profileMessage.className = "profile__message profile__message--error";
        return;
    }

    localStorage.setItem(ACCOUNT_PROFILE_KEY, JSON.stringify(profile));
    profileMessage.textContent = "Данные сохранены.";
    profileMessage.className = "profile__message profile__message--ok";
});

renderAuthState();
showAccountTab();
renderOrders();
loadProfile();

if (sessionStorage.getItem("bloodraze-need-address")) {
    sessionStorage.removeItem("bloodraze-need-address");
    profileMessage.textContent = "Укажите адрес доставки, чтобы оформить заказ. После сохранения вернитесь в корзину.";
    profileMessage.className = "profile__message profile__message--error";
}