const musicSingleTracks = musicSingles.map((single) => ({
    ...single,
    albumId: null,
    albumTitle: "Сингл"
}));

const musicAlbumTracks = musicAlbums.flatMap((album) =>
    album.tracks.map((track) => ({
        ...track,
        albumId: album.id,
        albumTitle: album.title,
        cover: album.cover
    }))
);

const musicTracks = [...musicAlbumTracks, ...musicSingleTracks];

const musicPlaysFmt = new Intl.NumberFormat("ru-RU");
const musicAlbumPlays = (album) => album.tracks.reduce((sum, t) => sum + t.plays, 0);
const musicTrackById = (id) => musicTracks.find((t) => t.id === id);

const topTracks = [...musicTracks].sort((a, b) => b.plays - a.plays).slice(0, 3);
const topAlbums = [...musicAlbums].sort((a, b) => musicAlbumPlays(b) - musicAlbumPlays(a)).slice(0, 3);

function queueFor(name) {
    if (name === "top") return topTracks;
    if (name === "singles") return musicSingleTracks;
    if (name.startsWith("album-")) {
        const id = Number(name.slice(6));
        return musicAlbumTracks.filter((t) => t.albumId === id);
    }
    return musicTracks;
}

function trackRowHtml(track, queueName) {
    const durationText = track.duration || "--:--";
    return `
        <li class="track" data-track-row="${track.id}">
            <button class="track__play" type="button" data-track="${track.id}" data-queue="${queueName}" aria-label="Играть: ${track.title}"></button>
            <div class="track__info">
                <span class="track__title">${track.title}</span>
                <span class="track__album">${track.albumTitle}</span>
            </div>
            <span class="track__plays">${musicPlaysFmt.format(track.plays)}</span>
            <span class="track__duration" data-duration-id="${track.id}">${durationText}</span>
        </li>`;
}

function albumCardHtml(album, withPlays) {
    return `
        <button class="album-card" type="button" data-open-album="${album.id}">
            <span class="album-card__cover">
                <img src="${album.cover}" alt="${album.title}" loading="lazy">
            </span>
            <span class="album-card__title">${album.title}</span>
            <span class="album-card__meta">${album.year}${withPlays ? ` · ${musicPlaysFmt.format(musicAlbumPlays(album))} прослушиваний` : ""}</span>
        </button>`;
}

function singleCardHtml(single) {
    return `
        <button class="single-card" type="button" data-track-row="${single.id}" data-track="${single.id}" data-queue="singles" aria-label="Играть: ${single.title}">
            <span class="single-card__cover">
                <img src="${single.cover}" alt="${single.title}" loading="lazy">
            </span>
            <span class="single-card__title">${single.title}</span>
            <span class="single-card__meta">Сингл · ${musicPlaysFmt.format(single.plays)}</span>
        </button>`;
}

function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function loadTrackDurations(tracksList) {
    tracksList.forEach((track) => {
        if (track.duration || track._loadingDuration) return;
        track._loadingDuration = true;

        const tempAudio = new Audio();
        tempAudio.preload = "metadata";
        tempAudio.src = track.src;

        tempAudio.addEventListener("loadedmetadata", () => {
            track.duration = formatDuration(tempAudio.duration);
            document.querySelectorAll(`[data-duration-id="${track.id}"]`).forEach((el) => {
                el.textContent = track.duration;
            });
            tempAudio.src = "";
        });
    });
}

const mainTrack = musicTrackById(musicFeatured.trackId);
const mainButton = document.querySelector("#main-play");

document.querySelector("#main-title").textContent = `${mainTrack.title} — ${mainTrack.albumTitle}`;
mainButton.addEventListener("click", () => {
    const current = musicPlayer.current();
    if (current && current.id === mainTrack.id && musicPlayer.isPlaying()) {
        return;
    }
    musicPlayer.play(musicTracks, mainTrack.id);
});

document.querySelector("#top-albums").innerHTML = topAlbums.map((a) => albumCardHtml(a, true)).join("");
document.querySelector("#top-tracks").innerHTML = topTracks.map((t) => trackRowHtml(t, "top")).join("");
document.querySelector("#albums-grid").innerHTML = musicAlbums.map((a) => albumCardHtml(a, false)).join("");
document.querySelector("#singles-grid").innerHTML = musicSingleTracks.map(singleCardHtml).join("");

loadTrackDurations([...topTracks, mainTrack]);

const albumModal = document.createElement("div");
albumModal.className = "album-modal";
albumModal.hidden = true;
albumModal.setAttribute("role", "dialog");
albumModal.setAttribute("aria-modal", "true");
albumModal.setAttribute("aria-label", "Альбом");
albumModal.innerHTML = `
    <div class="album-modal__backdrop" data-album-close></div>
    <div class="album-modal__dialog">
        <button class="album-modal__close" type="button" data-album-close aria-label="Закрыть окно">&#10005;</button>
        <div class="album-modal__content" data-album-content></div>
    </div>
`;
document.body.append(albumModal);

function openAlbum(id) {
    const album = musicAlbums.find((a) => a.id === id);
    if (!album) return;

    const tracks = queueFor(`album-${id}`);
    const content = albumModal.querySelector("[data-album-content]");

    content.innerHTML = `
        <div class="album-detail__head">
            <img class="album-detail__cover" src="${album.cover}" alt="${album.title}">
            <div class="album-detail__text">
                <h3 class="album-detail__title">${album.title}</h3>
                <p class="album-detail__meta">${album.year} · ${album.tracks.length} треков</p>
                <button class="music-main__button" type="button" data-track="${tracks[0].id}" data-queue="album-${id}">Слушать альбом</button>
            </div>
        </div>
        <ul class="track-list album-modal__tracks">
            ${tracks.map((t) => trackRowHtml(t, `album-${id}`)).join("")}
        </ul>
    `;

    albumModal.hidden = false;
    document.body.style.overflow = "hidden";

    loadTrackDurations(tracks);
    syncRows();
}

function closeAlbum() {
    albumModal.hidden = true;
    if (!document.querySelector(".lyrics-modal:not([hidden])")) {
        document.body.style.overflow = "";
    }
}

function syncRows() {
    const track = musicPlayer.current();
    const playing = musicPlayer.isPlaying();

    document.querySelectorAll("[data-track-row]").forEach((row) => {
        const isCurrent = Boolean(track) && Number(row.dataset.trackRow) === track.id;
        row.classList.toggle("is-current", isCurrent);
        row.classList.toggle("is-playing", isCurrent && playing);
    });
}

document.addEventListener("musicplayerchange", syncRows);

document.addEventListener("click", (event) => {
    const playButton = event.target.closest("[data-track]");
    if (playButton) {
        musicPlayer.play(queueFor(playButton.dataset.queue), Number(playButton.dataset.track));
        return;
    }

    const albumButton = event.target.closest("[data-open-album]");
    if (albumButton) {
        openAlbum(Number(albumButton.dataset.openAlbum));
        return;
    }

    if (event.target.closest("[data-album-close]")) {
        closeAlbum();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !albumModal.hidden) {
        closeAlbum();
    }
});