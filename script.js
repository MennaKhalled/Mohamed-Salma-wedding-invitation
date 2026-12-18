// Entrance: tap anywhere -> door video -> invitation

const entryScreen = document.getElementById("entryScreen");
const entryVideo = document.getElementById("entryVideo");
const invitationScreen = document.getElementById("invitationScreen");

let entryStarted = false;
let invitationRevealed = false;

function beginEntrance() {

    if (entryStarted) return;
    entryStarted = true;

    entryScreen.classList.add("started");

    // This tap is the user gesture the browser needs: unlock the music now,
    // so it can start by itself when the video ends.
    unlockWeddingMusic();

    // Show the video only once its first frame is on screen (no black flash)
    entryVideo.addEventListener("playing", function () {
        entryScreen.classList.add("video-on");
    }, { once: true });

    const playAttempt = entryVideo.play();

    if (playAttempt !== undefined) {
        playAttempt.catch(function (error) {
            console.log("Entrance video could not play:", error);
            revealInvitation();
        });
    }
}

function revealInvitation() {

    if (invitationRevealed) return;
    invitationRevealed = true;

    invitationScreen.style.display = "flex";
    document.body.classList.remove("entry-active");
    window.scrollTo(0, 0);

    // Cross-fade: invitation fades in while the entrance fades out
    requestAnimationFrame(function () {
        invitationScreen.classList.add("show");
        entryScreen.classList.add("leaving");

        // Start wedding music automatically
        startWeddingMusic();
    });

    setTimeout(function () {
        entryScreen.style.display = "none";
    }, 1000);
}

entryScreen.addEventListener("click", beginEntrance);

entryScreen.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        beginEntrance();
    }
});

// Video finished (or the file is missing / broken): open the invitation
entryVideo.addEventListener("ended", revealInvitation);

entryVideo.addEventListener("error", function () {
    console.log("Entrance video failed to load (check assets/entervideo.mp4)");
    if (entryStarted) revealInvitation();
});



// Wedding Music Controls

const weddingMusic = document.getElementById("weddingMusic");
const musicButton = document.getElementById("musicButton");
const musicIcon = document.getElementById("musicIcon");
const musicText = document.getElementById("musicText");

let musicIsPlaying = false;


// Called on the first tap: play-then-pause silently so the browser
// allows the music to start later without another tap.
function unlockWeddingMusic() {

    weddingMusic.muted = true;

    const unlock = weddingMusic.play();

    if (unlock !== undefined) {
        unlock.then(function () {
            // If the invitation is already open, leave the music playing
            if (!invitationRevealed) {
                weddingMusic.pause();
                weddingMusic.currentTime = 0;
            }
            weddingMusic.muted = false;
        }).catch(function () {
            weddingMusic.muted = false;
        });
    }
}

// Start music automatically when invitation appears
function startWeddingMusic() {

    weddingMusic.volume = 0.35;

    weddingMusic.play()
        .then(() => {
            musicIsPlaying = true;
            updateMusicButton();
        })
        .catch((error) => {
            console.log("Automatic playback blocked:", error);
            musicIsPlaying = false;
            updateMusicButton();
        });
}

// Update button
function updateMusicButton() {

    if (musicIsPlaying) {
        musicButton.classList.add("playing");
        musicText.textContent = "PLAYING";
    } else {
        musicButton.classList.remove("playing");
        musicText.textContent = "PLAY MUSIC";
    }
}

// Play / Pause button
musicButton.addEventListener("click", async function () {

    if (musicIsPlaying) {

        weddingMusic.pause();
        musicIsPlaying = false;

    } else {

        try {
            await weddingMusic.play();
            musicIsPlaying = true;
        } catch (error) {
            console.log("Music playback failed:", error);
        }

    }

    updateMusicButton();
});

