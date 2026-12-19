const shopList = document.querySelector("#shop-list");
const noteTimers = new Map();

function showAddedNote(noteElement, timerKey, qty) {
    if (!noteElement) return;
    noteElement.textContent = qty > 1 ? `✓ В корзине: ${qty} шт.` : "✓ Товар в корзине";
    noteElement.classList.add("product__note--visible");

    clearTimeout(noteTimers.get(timerKey));
    noteTimers.set(timerKey, setTimeout(() => {
        noteElement.classList.remove("product__note--visible");
    }, 2500));
}

if (shopList) {
    shopList.innerHTML = goods.map((g) => `
        <li class="product" data-id="${g.id}">
            <div class="product__image">
                <img src="${g.image}" alt="${g.name}" loading="lazy" style="--shift-y: ${g.shiftY || 0}%">
            </div>
            <h3 class="product__name">${g.name}</h3>
            <p class="product__price">${priceFmt.format(g.price)} ₽</p>
            <div class="product__buy">
                <button class="product__button" type="button" data-id="${g.id}">В корзину</button>
                <p class="product__note" role="status"></p>
            </div>
        </li>
    `).join("");

    shopList.addEventListener("click", (event) => {
        const button = event.target.closest(".product__button");
        if (button) {
            const id = button.dataset.id;
            const qty = addToCart(id);
            const note = button.parentElement.querySelector(".product__note");
            showAddedNote(note, id, qty);
            return;
        }

        const card = event.target.closest(".product");
        if (card) {
            openProductModal(Number(card.dataset.id));
        }
    });
}

const modal = document.getElementById("productModal");
const closeBtn = document.getElementById("closeModal");
const modalAddBtn = document.getElementById("modalAddToCart");
const modalNote = document.getElementById("modalNote");
let currentModalProductId = null;

function openProductModal(id) {
    if (!modal) return;
    const product = goods.find((item) => item.id === id);
    if (!product) return;

    currentModalProductId = product.id;

    document.getElementById("modalTitle").textContent = product.name;
    document.getElementById("modalPrice").textContent = `${priceFmt.format(product.price)} ₽`;
    document.getElementById("modalImg").src = product.image;
    document.getElementById("modalImg").alt = product.name;
    document.getElementById("modalDesc").textContent = product.desc || "Официальный мерч группы Bloodraze.";

    const sizesBlock = document.getElementById("modalSizesBlock");
    if (sizesBlock) {
        sizesBlock.style.display = product.hasSizes ? "block" : "none";
    }

    if (modalNote) {
        modalNote.classList.remove("product__note--visible");
    }

    modal.classList.add("product-modal--open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeProductModal() {
    if (!modal) return;
    modal.classList.remove("product-modal--open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

if (modal) {
    document.querySelectorAll(".product-modal__size-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".product-modal__size-btn")
                .forEach((b) => b.classList.remove("product-modal__size-btn--active"));
            btn.classList.add("product-modal__size-btn--active");
        });
    });

    if (modalAddBtn) {
        modalAddBtn.addEventListener("click", () => {
            if (!currentModalProductId) return;

            const qty = addToCart(String(currentModalProductId));
            showAddedNote(modalNote, `modal-${currentModalProductId}`, qty);

            const cardBtn = shopList?.querySelector(`.product__button[data-id="${currentModalProductId}"]`);
            if (cardBtn) {
                const cardNote = cardBtn.parentElement.querySelector(".product__note");
                showAddedNote(cardNote, String(currentModalProductId), qty);
            }
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", closeProductModal);
    }

    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeProductModal();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("product-modal--open")) {
            closeProductModal();
        }
    });
}