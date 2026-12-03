const homeConcertsList = document.querySelector("#home-concerts-list");

if (homeConcertsList) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = concerts
        .filter((c) => new Date(c.date) >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 3);

    const dayFmt = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });
    const weekdayFmt = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });

    const actionHtml = (c) => {
        if (c.status === "soldout") {
            return `<span class="home-concert__status home-concert__status--soldout">Продано</span>`;
        }
        if (c.status === "announced") {
            return `<span class="home-concert__status home-concert__status--announced">Скоро</span>`;
        }
        return `<button class="home-concert__button" type="button" data-ticket="${c.id}">Купить билет</button>`;
    };

    homeConcertsList.innerHTML = upcoming.map((c) => {
        const d = new Date(c.date);
        return `
            <li class="home-concert">
                <div class="home-concert__date">
                    <span class="home-concert__day">${dayFmt.format(d)}</span>
                    <span class="home-concert__weekday">${weekdayFmt.format(d)}</span>
                </div>
                <div class="home-concert__info">
                    <h3 class="home-concert__city">${c.city}</h3>
                    <p class="home-concert__venue">${c.venue} · ${c.address}</p>
                    <p class="home-concert__meta">${c.time} · ${c.price}</p>
                </div>
                <div class="home-concert__action">${actionHtml(c)}</div>
            </li>`;
    }).join("");
}