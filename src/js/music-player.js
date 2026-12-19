const musicPlayer = (() => {
    const audio = new Audio();
    audio.volume = 0.8;

    let queue = [];
    let currentIndex = -1;
    let isSeeking = false;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    const playerBar = document.createElement("div");
    playerBar.className = "player-bar";
    playerBar.hidden = true;
    playerBar.innerHTML = `
        <div class="player-bar__inner">
            <img class="player-bar__cover" src="" alt="" data-p-cover>
            <div class="player-bar__center">
                <div class="player-bar__top">
                    <span class="player-bar__title" data-p-title>Название трека</span>
                    <span class="player-bar__time">
                        <span data-p-current>00:00</span> / <span data-p-duration>00:00</span>
                    </span>
                </div>
                <input class="player-range player-bar__seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="Перемотка трека" data-p-seek>
            </div>
            <div class="player-bar__controls">
                <button class="player-btn" type="button" data-p-prev aria-label="Предыдущий трек">&#9664;&#9664;</button>
                <button class="player-btn player-btn--play" type="button" data-p-toggle aria-label="Пауза или воспроизведение">&#9654;</button>
                <button class="player-btn" type="button" data-p-next aria-label="Следующий трек">&#9654;&#9654;</button>
            </div>
            <div class="player-bar__extra">
                <div class="player-volume">
                    <button class="player-btn player-btn--small" type="button" data-p-mute aria-label="Звук">&#128266;</button>
                    <input class="player-range player-volume__range" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="Громкость" data-p-volume>
                </div>
                <button class="player-lyrics-btn" type="button" data-p-open-lyrics aria-label="Открыть текст песни" title="Текст песни">Tt</button>
                <button class="player-close-btn" type="button" data-p-close aria-label="Закрыть плеер" title="Закрыть плеер">&#10005;</button>
            </div>
        </div>
    `;

    const lyricsModal = document.createElement("div");
    lyricsModal.className = "lyrics-modal";
    lyricsModal.hidden = true;
    lyricsModal.setAttribute("role", "dialog");
    lyricsModal.setAttribute("aria-modal", "true");
    lyricsModal.setAttribute("aria-label", "Текст песни");
    lyricsModal.innerHTML = `
        <div class="lyrics-modal__backdrop" data-m-close></div>
        <div class="lyrics-modal__dialog">
            <button class="lyrics-modal__close" type="button" data-m-close aria-label="Закрыть окно">&#10005;</button>
            <div class="lyrics-modal__body">
                <div class="lyrics-modal__left">
                    <div class="lyrics-modal__cover-wrap">
                        <img class="lyrics-modal__cover" src="" alt="" data-m-cover>
                    </div>
                    <p class="lyrics-modal__album" data-m-album>Название альбома / сингла</p>
                </div>
                <div class="lyrics-modal__right">
                    <h3 class="lyrics-modal__heading">Текст песни</h3>
                    <div class="lyrics-modal__text" data-m-lyrics></div>
                </div>
            </div>
            <div class="lyrics-modal__footer">
                <div class="lyrics-modal__track-row">
                    <span class="lyrics-modal__track-title" data-m-title>Название трека</span>
                    <span class="lyrics-modal__time">
                        <span data-m-current>00:00</span> / <span data-m-duration>00:00</span>
                    </span>
                </div>
                <input class="player-range lyrics-modal__seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="Перемотка трека" data-m-seek>
                <div class="lyrics-modal__controls-row">
                    <div class="lyrics-modal__buttons">
                        <button class="player-btn" type="button" data-p-prev aria-label="Предыдущий трек">&#9664;&#9664;</button>
                        <button class="player-btn player-btn--play" type="button" data-p-toggle aria-label="Пауза или воспроизведение">&#9654;</button>
                        <button class="player-btn" type="button" data-p-next aria-label="Следующий трек">&#9654;&#9654;</button>
                    </div>
                    <div class="player-volume">
                        <button class="player-btn player-btn--small" type="button" data-p-mute aria-label="Звук">&#128266;</button>
                        <input class="player-range player-volume__range" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="Громкость" data-m-volume>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.append(playerBar, lyricsModal);

    const seekInputs = [playerBar.querySelector("[data-p-seek]"), lyricsModal.querySelector("[data-m-seek]")];
    const volumeInputs = [playerBar.querySelector("[data-p-volume]"), lyricsModal.querySelector("[data-m-volume]")];
    const currentTimeEls = [playerBar.querySelector("[data-p-current]"), lyricsModal.querySelector("[data-m-current]")];
    const durationEls = [playerBar.querySelector("[data-p-duration]"), lyricsModal.querySelector("[data-m-duration]")];
    const toggleButtons = document.querySelectorAll("[data-p-toggle]");
    const muteButtons = document.querySelectorAll("[data-p-mute]");

    function getCurrentTrack() {
        return currentIndex >= 0 ? queue[currentIndex] : null;
    }

    function getLyricsForTrack(track) {
        if (!track) return "";
        if (typeof musicLyrics !== "undefined" && musicLyrics[track.title]) {
            return musicLyrics[track.title];
        }
        return `Текст композиции «${track.title}» (${track.albumTitle}) скоро появится.`;
    }

    function notifyChange() {
        document.dispatchEvent(new CustomEvent("musicplayerchange"));
    }

    function updateProgressUI() {
        const duration = audio.duration || 0;
        const current = audio.currentTime || 0;
        const percent = duration > 0 ? (current / duration) * 100 : 0;

        currentTimeEls.forEach((el) => {
            el.textContent = formatTime(current);
        });
        durationEls.forEach((el) => {
            el.textContent = formatTime(duration);
        });

        if (!isSeeking) {
            seekInputs.forEach((input) => {
                input.value = percent;
                input.style.setProperty("--progress", `${percent}%`);
            });
        }
    }

    function updatePlayStateUI() {
        const playing = !audio.paused && !audio.ended;
        toggleButtons.forEach((btn) => {
            btn.innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";
        });
        notifyChange();
    }

    function updateVolumeUI() {
        const muted = audio.muted || audio.volume === 0;
        const val = muted ? 0 : audio.volume;
        volumeInputs.forEach((input) => {
            input.value = val;
            input.style.setProperty("--progress", `${val * 100}%`);
        });
        muteButtons.forEach((btn) => {
            btn.innerHTML = muted ? "&#128263;" : "&#128266;";
        });
    }

    function renderTrackInfo() {
        const track = getCurrentTrack();
        if (!track) return;

        playerBar.hidden = false;
        document.body.classList.add("has-player");

        playerBar.querySelector("[data-p-cover]").src = track.cover;
        playerBar.querySelector("[data-p-cover]").alt = track.title;
        playerBar.querySelector("[data-p-title]").textContent = track.title;

        lyricsModal.querySelector("[data-m-cover]").src = track.cover;
        lyricsModal.querySelector("[data-m-cover]").alt = track.title;
        lyricsModal.querySelector("[data-m-album]").textContent = track.albumTitle;
        lyricsModal.querySelector("[data-m-title]").textContent = track.title;
        lyricsModal.querySelector("[data-m-lyrics]").textContent = getLyricsForTrack(track);

        updateProgressUI();
    }

    function loadAndPlay(index) {
        if (index < 0 || index >= queue.length) return;
        currentIndex = index;
        const track = queue[currentIndex];
        audio.src = track.src;
        renderTrackInfo();
        audio.play().catch(() => {});
        updatePlayStateUI();
    }

    function play(newQueue, trackId) {
        const current = getCurrentTrack();
        if (current && current.id === trackId) {
            toggle();
            return;
        }
        queue = Array.isArray(newQueue) && newQueue.length ? newQueue : [];
        const foundIndex = queue.findIndex((t) => t.id === trackId);
        if (foundIndex !== -1) {
            loadAndPlay(foundIndex);
        }
    }

    function toggle() {
        if (!getCurrentTrack()) return;
        if (audio.paused) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    }

    function next() {
        if (!queue.length) return;
        const nextIndex = (currentIndex + 1) % queue.length;
        loadAndPlay(nextIndex);
    }

    function prev() {
        if (!queue.length) return;
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            return;
        }
        const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
        loadAndPlay(prevIndex);
    }

    function closePlayer() {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        queue = [];
        currentIndex = -1;
        closeLyrics();
        playerBar.hidden = true;
        document.body.classList.remove("has-player");
        notifyChange();
    }

    function openLyrics() {
        if (!getCurrentTrack()) return;
        lyricsModal.hidden = false;
        document.body.style.overflow = "hidden";
    }

    function closeLyrics() {
        lyricsModal.hidden = true;
        if (!document.querySelector(".album-modal:not([hidden])")) {
            document.body.style.overflow = "";
        }
    }

    audio.addEventListener("timeupdate", updateProgressUI);
    audio.addEventListener("loadedmetadata", updateProgressUI);
    audio.addEventListener("play", updatePlayStateUI);
    audio.addEventListener("pause", updatePlayStateUI);
    audio.addEventListener("ended", next);

    seekInputs.forEach((input) => {
        input.addEventListener("input", () => {
            isSeeking = true;
            const percent = Number(input.value);
            seekInputs.forEach((el) => {
                el.value = percent;
                el.style.setProperty("--progress", `${percent}%`);
            });
            if (audio.duration) {
                const previewTime = (percent / 100) * audio.duration;
                currentTimeEls.forEach((el) => {
                    el.textContent = formatTime(previewTime);
                });
            }
        });

        input.addEventListener("change", () => {
            if (audio.duration) {
                audio.currentTime = (Number(input.value) / 100) * audio.duration;
            }
            isSeeking = false;
        });
    });

    volumeInputs.forEach((input) => {
        input.addEventListener("input", () => {
            audio.muted = false;
            audio.volume = Number(input.value);
            updateVolumeUI();
        });
    });

    document.addEventListener("click", (event) => {
        if (event.target.closest("[data-p-toggle]")) toggle();
        if (event.target.closest("[data-p-prev]")) prev();
        if (event.target.closest("[data-p-next]")) next();
        if (event.target.closest("[data-p-open-lyrics]")) openLyrics();
        if (event.target.closest("[data-m-close]")) closeLyrics();
        if (event.target.closest("[data-p-close]")) closePlayer();
        if (event.target.closest("[data-p-mute]")) {
            audio.muted = !audio.muted;
            updateVolumeUI();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !lyricsModal.hidden) {
            closeLyrics();
        }
    });

    updateVolumeUI();

    return {
        play,
        toggle,
        next,
        prev,
        close: closePlayer,
        current: getCurrentTrack,
        isPlaying: () => !audio.paused && !audio.ended
    };
})();