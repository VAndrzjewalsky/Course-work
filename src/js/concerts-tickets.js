const concertsItems = document.querySelector("#concerts-items");
const concertsEmpty = document.querySelector("#concerts-empty");

if (concertsItems) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = concerts
        .filter((c) => new Date(c.date) >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    const dayFmt = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });
    const yearFmt = new Intl.DateTimeFormat("ru-RU", { year: "numeric" });
    const weekdayFmt = new Intl.DateTimeFormat("ru-RU", { weekday: "long" });

    const actionHtml = (c) => {
        if (c.status === "soldout") {
            return `<span class="concert-row__status concert-row__status--soldout">Билеты проданы</span>`;
        }
        if (c.status === "announced") {
            return `<span class="concert-row__status concert-row__status--announced">Скоро в продаже</span>`;
        }
        return `<button class="concert-row__button" type="button" data-ticket="${c.id}">Купить билет</button>`;
    };

    if (upcoming.length === 0) {
        concertsEmpty.hidden = false;
    } else {
        concertsItems.innerHTML = upcoming.map((c) => {
            const d = new Date(c.date);
            return `
                <li class="concert-row">
                    <img class="concert-row__img" src="${c.image}" alt="" loading="lazy">
                    <div class="concert-row__date">
                        <span class="concert-row__day">${dayFmt.format(d)}</span>
                        <span class="concert-row__weekday">${weekdayFmt.format(d)}, ${yearFmt.format(d)}</span>
                    </div>
                    <div class="concert-row__info">
                        <h3 class="concert-row__city">${c.city}</h3>
                        <p class="concert-row__venue">${c.venue} · ${c.address}</p>
                        <p class="concert-row__meta">Начало в ${c.time} · ${c.price}</p>
                    </div>
                    <div class="concert-row__action">${actionHtml(c)}</div>
                </li>`;
        }).join("");
    }
}