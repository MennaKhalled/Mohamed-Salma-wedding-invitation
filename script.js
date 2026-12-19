// Entrance: tap anywhere -> door video -> invitation

const entryScreen = document.getElementById("entryScreen");
const entryVideo = document.getElementById("entryVideo");
const invitationScreen = document.getElementById("invitationScreen");
const heroVideo = document.getElementById("heroVideo");
const scrollDown = document.getElementById("scrollDown");

let entryStarted = false;
let invitationRevealed = false;

function beginEntrance() {

    if (entryStarted) return;
    entryStarted = true;

    entryScreen.classList.add("started");

    // The wedding music starts with the very first tap
    startWeddingMusic();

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

        // Background video of the first part
        const heroPlay = heroVideo.play();
        if (heroPlay !== undefined) {
            heroPlay.catch(function () {});
        }

        updateMusicButton();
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

// "Scroll Down" cue -> Quran verse section
scrollDown.addEventListener("click", function (event) {
    event.preventDefault();
    document.getElementById("verse").scrollIntoView({ behavior: "smooth" });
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


// Start the wedding music (called by the first tap on the entrance screen)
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

