const homeConcertsList = document.querySelector("#home-concerts-list");

if (homeConcertsList) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingConcerts = concerts
        .filter((concert) => new Date(concert.date) >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 3);

    const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long"
    });

    const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", {
        weekday: "short"
    });

    homeConcertsList.innerHTML = upcomingConcerts
        .map((concert) => {
            const concertDate = new Date(concert.date);
            const day = dateFormatter.format(concertDate);
            const weekday = weekdayFormatter.format(concertDate);

            const status =
                concert.status === "soldout"
                    ? `<span class="home-concert__status home-concert__status--soldout">Билеты проданы</span>`
                    : concert.status === "announced"
                        ? `<span class="home-concert__status home-concert__status--announced">Скоро в продаже</span>`
                        : `<a class="home-concert__button" href="${concert.ticketUrl}">Купить билет</a>`;

            return `
                <li class="home-concert">
                    <div class="home-concert__date">
                        <span class="home-concert__day">${day}</span>
                        <span class="home-concert__weekday">${weekday}</span>
                    </div>

                    <div class="home-concert__info">
                        <h3 class="home-concert__city">${concert.city}</h3>
                        <p class="home-concert__venue">
                            ${concert.venue} · ${concert.time}
                        </p>
                    </div>

                    <div class="home-concert__action">
                        ${status}
                    </div>
                </li>
            `;
        })
        .join("");
}