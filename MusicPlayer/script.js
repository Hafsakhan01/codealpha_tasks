
const audio = document.getElementById("audio");
const fileInput = document.getElementById("fileInput");

const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

const songTitle = document.getElementById("songTitle");
const artistName = document.getElementById("artistName");
const progress = document.getElementById("progress");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const volume = document.getElementById("volume");

const trackList = document.getElementById("trackList");
const emptyState = document.getElementById("emptyState");
const trackCount = document.getElementById("trackCount");

let songs = [];
let currentIndex = -1;
let isShuffle = false;
let isRepeat = false;

audio.volume = 0.8;

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${String(secs).padStart(2, "0")}`;
}

function renderPlaylist() {
    trackList.innerHTML = "";
    emptyState.style.display = songs.length ? "none" : "block";

    trackCount.textContent =
        `${songs.length} ${songs.length === 1 ? "TRACK" : "TRACKS"}`;

    songs.forEach((song, index) => {
        const track = document.createElement("div");
        track.className = "track";

        if (index === currentIndex) {
            track.classList.add("active");
        }

        const number = document.createElement("span");
        number.className = "track-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const details = document.createElement("div");
        details.className = "track-details";

        const title = document.createElement("h4");
        title.textContent = song.name;

        const artist = document.createElement("p");
        artist.textContent = "Local audio file";

        details.append(title, artist);

        const icon = document.createElement("span");
        icon.className = "track-play";
        icon.textContent = index === currentIndex && !audio.paused ? "♫" : "▶";

       // Delete button
const deleteBtn = document.createElement("button");
deleteBtn.className = "track-delete";
deleteBtn.textContent = "×";
deleteBtn.title = "Delete song";

// Delete song functionality
deleteBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    removeSong(index);
});

track.append(number, details, icon, deleteBtn);

track.addEventListener("click", () => {
    loadSong(index);
    playSong();
});

        trackList.appendChild(track);
    });
}

function addSongs(files) {
    const audioFiles = Array.from(files).filter(file =>
        file.type.startsWith("audio/")
    );

    audioFiles.forEach(file => {
        songs.push({
            name: file.name.replace(/\.[^/.]+$/, ""),
            url: URL.createObjectURL(file)
        });
    });

    renderPlaylist();

    if (currentIndex === -1 && songs.length > 0) {
        loadSong(0);
    }
}
function removeSong(index) {
    const removedSong = songs[index];

    // Stop audio if currently playing song is deleted
    if (index === currentIndex) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
    }

    // Remove song from playlist
    songs.splice(index, 1);

    // Release audio file memory
    URL.revokeObjectURL(removedSong.url);

    if (songs.length === 0) {
        currentIndex = -1;

        songTitle.textContent = "No song selected";
        artistName.textContent = "Add your favourite music";

        progress.value = 0;
        currentTime.textContent = "0:00";
        duration.textContent = "0:00";
    } 
    else if (index === currentIndex) {
        currentIndex = -1;
        loadSong(Math.min(index, songs.length - 1));
    } 
    else {
        if (index < currentIndex) {
            currentIndex--;
        }

        renderPlaylist();
    }
}

function loadSong(index) {
    if (index < 0 || index >= songs.length) return;

    currentIndex = index;
    audio.src = songs[index].url;

    songTitle.textContent = songs[index].name;
    artistName.textContent = "Local audio file";

    progress.value = 0;
    currentTime.textContent = "0:00";
    duration.textContent = "0:00";

    renderPlaylist();
}

function playSong() {
    if (currentIndex === -1) {
        if (songs.length === 0) {
            fileInput.click();
            return;
        }

        loadSong(0);
    }

    audio.play().catch(() => {
        songTitle.textContent = "Unable to play this file";
    });
}

function pauseSong() {
    audio.pause();
}

playBtn.addEventListener("click", () => {
    if (audio.paused) {
        playSong();
    } else {
        pauseSong();
    }
});

audio.addEventListener("play", () => {
    playBtn.textContent = "Ⅱ";
    renderPlaylist();
});

audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    renderPlaylist();
});

function nextSong() {
    if (!songs.length) return;

    let nextIndex;

    if (isShuffle && songs.length > 1) {
        do {
            nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === currentIndex);
    } else {
        nextIndex = (currentIndex + 1) % songs.length;
    }

    loadSong(nextIndex);
    playSong();
}

function previousSong() {
    if (!songs.length) return;

    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    const previousIndex =
        (currentIndex - 1 + songs.length) % songs.length;

    loadSong(previousIndex);
    playSong();
}

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

audio.addEventListener("ended", () => {
    if (isRepeat) {
        audio.currentTime = 0;
        playSong();
    } else {
        nextSong();
    }
});

shuffleBtn.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("active", isShuffle);
});

repeatBtn.addEventListener("click", () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle("active", isRepeat);
});

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;

    progress.value = (audio.currentTime / audio.duration) * 100;
    currentTime.textContent = formatTime(audio.currentTime);
});

progress.addEventListener("input", () => {
    if (audio.duration) {
        audio.currentTime = (progress.value / 100) * audio.duration;
    }
});

volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
});

fileInput.addEventListener("change", event => {
    addSongs(event.target.files);
    fileInput.value = "";
});

// Keyboard shortcuts
document.addEventListener("keydown", event => {
    if (event.target.tagName === "INPUT") return;

    if (event.code === "Space") {
        event.preventDefault();

        if (audio.paused) playSong();
        else pauseSong();
    }

    if (event.code === "ArrowRight" && audio.duration) {
        audio.currentTime = Math.min(
            audio.currentTime + 5,
            audio.duration
        );
    }

    if (event.code === "ArrowLeft" && audio.duration) {
        audio.currentTime = Math.max(audio.currentTime - 5, 0);
    }
});

renderPlaylist();
