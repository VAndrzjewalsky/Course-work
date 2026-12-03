const shopList = document.querySelector("#shop-list");
const noteTimers = new Map();

if (shopList) {
    shopList.innerHTML = goods.map((g) => `
        <li class="product">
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
        if (!button) return;

        const id = button.dataset.id;
        const qty = addToCart(id);
        const note = button.parentElement.querySelector(".product__note");

        note.textContent = qty > 1 ? `✓ В корзине: ${qty} шт.` : "✓ Товар в корзине";
        note.classList.add("product__note--visible");

        clearTimeout(noteTimers.get(id));
        noteTimers.set(id, setTimeout(() => {
            note.classList.remove("product__note--visible");
        }, 2500));
    });
}