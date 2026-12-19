const CART_KEY = "bloodraze-cart";
const CART_ORDERS_KEY = "bloodraze-orders";
const CART_AUTH_KEY = "bloodraze-auth";
const CART_PROFILE_KEY = "bloodraze-profile";
const CART_NEED_ADDRESS_KEY = "bloodraze-need-address";
const MAX_GOODS = 99;
const MAX_TICKETS = 10;
const priceFmt = new Intl.NumberFormat("ru-RU");
const cartDateFmt = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

let cartDrawer;
let cartOverlay;
let lastFocused = null;

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || {};
    } catch {
        return {};
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCart();
}

function maxQtyFor(key) {
    return String(key).startsWith("t") ? MAX_TICKETS : MAX_GOODS;
}

function addToCart(key) {
    key = String(key);
    const cart = getCart();
    cart[key] = Math.min((cart[key] || 0) + 1, maxQtyFor(key));
    saveCart(cart);
    return cart[key];
}

function changeQty(key, delta) {
    const cart = getCart();
    const next = (cart[key] || 0) + delta;
    if (next <= 0) {
        delete cart[key];
    } else {
        cart[key] = Math.min(next, maxQtyFor(key));
    }
    saveCart(cart);
}

function removeFromCart(key) {
    const cart = getCart();
    delete cart[key];
    saveCart(cart);
}

function getCartItems() {
    const cart = getCart();

    return Object.entries(cart)
        .map(([key, qty]) => {
            if (key.startsWith("t")) {
                if (typeof concerts === "undefined") return null;
                const c = concerts.find((item) => item.id === Number(key.slice(1)));
                if (!c) return null;
                return {
                    key,
                    qty,
                    max: MAX_TICKETS,
                    name: `Билет: ${c.city}`,
                    meta: `${cartDateFmt.format(new Date(c.date))} · ${c.venue}`,
                    price: c.priceValue,
                    image: c.image
                };
            }


            if (typeof goods === "undefined") return null;
            const g = goods.find((item) => item.id === Number(key));
            if (!g) return null;
            return { key, qty, max: MAX_GOODS, name: g.name, meta: "", price: g.price, image: g.image };
        })
        .filter(Boolean);
}

function getCartCount() {
    return getCartItems().reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
    return getCartItems().reduce((sum, item) => sum + item.qty * item.price, 0);
}

function getCartLink() {
    return document.querySelector('.header__actions a[href="shop.html"]');
}

function updateCartBadge() {
    const link = getCartLink();
    if (!link) return;

    let badge = link.querySelector(".header__cart-count");
    if (!badge) {
        link.classList.add("header__icon--cart");
        badge = document.createElement("span");
        badge.className = "header__cart-count";
        badge.setAttribute("aria-hidden", "true");
        link.appendChild(badge);
    }

    const count = getCartCount();
    badge.hidden = count === 0;
    badge.textContent = count > 99 ? "99+" : count;
    link.setAttribute("aria-label", count ? `Корзина, товаров: ${count}` : "Корзина");
}

function createCartDrawer() {
    cartOverlay = document.createElement("div");
    cartOverlay.className = "cart-overlay";

    cartDrawer = document.createElement("aside");
    cartDrawer.className = "cart";
    cartDrawer.setAttribute("role", "dialog");
    cartDrawer.setAttribute("aria-modal", "true");
    cartDrawer.setAttribute("aria-labelledby", "cart-title");
    cartDrawer.setAttribute("aria-hidden", "true");

    cartDrawer.innerHTML = `
        <div class="cart__head">
            <h2 class="cart__title" id="cart-title">Корзина</h2>
            <button class="cart__close" type="button" aria-label="Закрыть корзину">×</button>
        </div>
        <ul class="cart__list"></ul>
        <div class="cart__empty">
            <p>В корзине пока пусто</p>
            <a href="shop.html" class="cart__link">Перейти к мерчу</a>
        </div>
        <div class="cart__footer">
            <div class="cart__total">
                <span>Итого</span>
                <strong class="cart__sum">0 ₽</strong>
            </div>
            <a href="account.html#orders" class="cart__checkout" data-checkout>Оформить заказ</a>
        </div>
    `;

    document.body.append(cartOverlay, cartDrawer);

    cartOverlay.addEventListener("click", closeCart);
    cartDrawer.querySelector(".cart__close").addEventListener("click", closeCart);

    cartDrawer.addEventListener("click", (event) => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const key = button.dataset.key;
        if (button.dataset.action === "plus") changeQty(key, 1);
        if (button.dataset.action === "minus") changeQty(key, -1);
        if (button.dataset.action === "remove") removeFromCart(key);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeCart();
    });
}

function renderCart() {
    if (!cartDrawer) return;

    const items = getCartItems();
    const list = cartDrawer.querySelector(".cart__list");
    const empty = cartDrawer.querySelector(".cart__empty");
    const footer = cartDrawer.querySelector(".cart__footer");

    empty.hidden = items.length > 0;
    footer.hidden = items.length === 0;
    list.hidden = items.length === 0;

    list.innerHTML = items.map((item) => `
        <li class="cart-item">
            <div class="cart-item__image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item__info">
                <h3 class="cart-item__name">${item.name}</h3>
                ${item.meta ? `<p class="cart-item__meta">${item.meta}</p>` : ""}
                <p class="cart-item__price">${priceFmt.format(item.price * item.qty)} ₽</p>
                <div class="cart-item__qty">
                    <button type="button" data-action="minus" data-key="${item.key}" aria-label="Уменьшить количество">−</button>
                    <span>${item.qty}</span>
                    <button type="button" data-action="plus" data-key="${item.key}" aria-label="Увеличить количество" ${item.qty >= item.max ? "disabled" : ""}>+</button>
                </div>
            </div>
            <button class="cart-item__remove" type="button" data-action="remove" data-key="${item.key}" aria-label="Убрать ${item.name}">Убрать</button>
        </li>
    `).join("");

    cartDrawer.querySelector(".cart__sum").textContent = `${priceFmt.format(getCartTotal())} ₽`;
}

function openCart() {
    lastFocused = document.activeElement;
    renderCart();
    cartDrawer.classList.add("cart--open");
    cartOverlay.classList.add("cart-overlay--open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-lock");
    cartDrawer.querySelector(".cart__close").focus();
}

function closeCart() {
    if (!cartDrawer.classList.contains("cart--open")) return;
    cartDrawer.classList.remove("cart--open");
    cartOverlay.classList.remove("cart-overlay--open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cart-lock");
    if (lastFocused) lastFocused.focus();
}

function getSavedOrders() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_ORDERS_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function nextOrderId(orders) {
    const numbers = orders
        .map((order) => Number(String(order.id).replace("BR-", "")))
        .filter(Number.isFinite);
    const last = numbers.length ? Math.max(...numbers) : 1042;
    return `BR-${last + 1}`;
}

function getSavedProfile() {
    try {
        return JSON.parse(localStorage.getItem(CART_PROFILE_KEY)) || {};
    } catch {
        return {};
    }
}

function checkout() {
    const items = getCartItems();
    if (!items.length) return;

    if (localStorage.getItem(CART_AUTH_KEY) !== "1") {
        window.location.assign("account.html");
        return;
    }

    const profile = getSavedProfile();

    if (!profile.address) {
        sessionStorage.setItem(CART_NEED_ADDRESS_KEY, "1");
        window.location.assign("account.html#account");
        if (window.location.pathname.endsWith("account.html")) {
            window.location.reload();
        }
        return;
    }

    const orders = getSavedOrders();

    orders.push({
        id: nextOrderId(orders),
        date: new Date().toLocaleDateString("sv-SE"),
        status: "new",
        address: profile.address,
        items: items.map((item) => ({
            title: item.meta ? `${item.name} (${item.meta})` : item.name,
            qty: item.qty,
            price: item.price
        })),
        total: getCartTotal()
    });

    localStorage.setItem(CART_ORDERS_KEY, JSON.stringify(orders));
    saveCart({});

    window.location.assign("account.html#orders");
    if (window.location.pathname.endsWith("account.html")) {
        window.location.reload();
    }
}

document.addEventListener("click", (event) => {
    const checkoutButton = event.target.closest("[data-checkout]");
    if (checkoutButton) {
        event.preventDefault();
        checkout();
        return;
    }

    const button = event.target.closest("[data-ticket]");
    if (!button) return;

    addToCart(`t${button.dataset.ticket}`);

    if (!button.dataset.label) button.dataset.label = button.textContent;
    button.textContent = "В корзине ✓";
    clearTimeout(button._timer);
    button._timer = setTimeout(() => {
        button.textContent = button.dataset.label;
    }, 1500);
});

document.addEventListener("DOMContentLoaded", () => {
    createCartDrawer();
    updateCartBadge();
    renderCart();

    const link = getCartLink();
    if (link) {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            openCart();
        });
    }
});

window.addEventListener("storage", () => {
    updateCartBadge();
    renderCart();
});