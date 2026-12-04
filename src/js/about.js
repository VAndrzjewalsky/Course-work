const chooseView = document.querySelector("#about-choose");
const historyView = document.querySelector("#about-history");
const membersView = document.querySelector("#about-members");

function showAboutView() {
    const hash = location.hash;

    chooseView.style.display = (hash === "#history" || hash === "#members") ? "none" : "";
    historyView.style.display = hash === "#history" ? "block" : "none";
    membersView.style.display = hash === "#members" ? "block" : "none";

    window.scrollTo(0, 0);
}

window.addEventListener("hashchange", showAboutView);
showAboutView();


const historyTimeline = document.querySelector("#history-timeline");

historyTimeline.innerHTML = aboutMembers.map((m) => `
    <article class="history-step">
        <div class="history-step__photo">
            <img src="${m.photo}" alt="${m.name}" loading="lazy">
        </div>
        <div class="history-step__text">
            <span class="history-step__year">${m.year}</span>
            <h3 class="history-step__name">${m.name}</h3>
            <p class="history-step__role">${m.role}</p>
            <p class="history-step__story">${m.story}</p>
        </div>
    </article>
`).join("");

const stepObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            stepObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.25 });

document.querySelectorAll(".history-step").forEach((step) => stepObserver.observe(step));


const membersTrack = document.querySelector("#members-track");
const prevButton = document.querySelector(".carousel__button--prev");
const nextButton = document.querySelector(".carousel__button--next");
let currentMember = 0;

membersTrack.innerHTML = aboutMembers.map((m) => `
    <article class="member-card">
        <img class="member-card__photo" src="${m.photo}" alt="${m.name}" loading="lazy">
        <div class="member-card__info">
            <h3 class="member-card__name">${m.name}</h3>
            <p class="member-card__role">${m.role}</p>
        </div>
    </article>
`).join("");

const memberCards = membersTrack.querySelectorAll(".member-card");

function updateCarousel() {
    memberCards.forEach((card, i) => {
        const offset = i - currentMember;
        card.style.setProperty("--offset", offset);
        card.style.setProperty("--abs", Math.abs(offset));
        card.style.zIndex = memberCards.length - Math.abs(offset);
        card.classList.toggle("is-active", offset === 0);
    });

    prevButton.disabled = currentMember === 0;
    nextButton.disabled = currentMember === memberCards.length - 1;
}

function goToMember(index) {
    currentMember = Math.max(0, Math.min(memberCards.length - 1, index));
    updateCarousel();
}

prevButton.addEventListener("click", () => goToMember(currentMember - 1));
nextButton.addEventListener("click", () => goToMember(currentMember + 1));

memberCards.forEach((card, i) => {
    card.addEventListener("click", () => goToMember(i));
});

document.addEventListener("keydown", (event) => {
    if (location.hash !== "#members") return;
    if (event.key === "ArrowLeft") goToMember(currentMember - 1);
    if (event.key === "ArrowRight") goToMember(currentMember + 1);
});

let swipeStartX = null;

membersTrack.addEventListener("pointerdown", (event) => {
    swipeStartX = event.clientX;
});

membersTrack.addEventListener("pointerup", (event) => {
    if (swipeStartX === null) return;
    const diff = event.clientX - swipeStartX;
    if (Math.abs(diff) > 50) goToMember(currentMember + (diff < 0 ? 1 : -1));
    swipeStartX = null;
});

updateCarousel();