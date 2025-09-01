
const moods = {
  happy:  { emoji: "😊", quote: "Keep smiling, it makes people wonder what you're up to.", music: "music/happy.mp3" },
  sad:    { emoji: "😢", quote: "It's okay to feel not okay.",                         music: "music/sad.mp3" },
  angry:  { emoji: "😡", quote: "Take a deep breath and let it go.",                  music: "music/angry.mp3" },
  tired:  { emoji: "😴", quote: "Rest if you must, but don’t quit.",                  music: "music/tired.mp3" },
  excited:{ emoji: "🤩", quote: "Let your excitement be louder than your fears.",     music: "music/excited.mp3" }
};
const moodButtons     = document.querySelectorAll(".mood-buttons button");
const moodTitle       = document.getElementById("mood-title");
const quoteText       = document.getElementById("quote");
const customQuoteInput= document.getElementById("custom-quote-input");
const saveQuoteBtn    = document.getElementById("save-quote");
const themeToggleBtn  = document.getElementById("toggle-theme");
const volumeControl   = document.getElementById("volume-control");
const stopMusicBtn    = document.getElementById("stop-music");
const bgMusic         = document.getElementById("bg-music");
const shareWhatsappBtn= document.getElementById("share-whatsapp");
const shareTwitterBtn = document.getElementById("share-twitter");
const copyQuoteBtn    = document.getElementById("copy-quote");
window.onload = () => {
  const savedMood = localStorage.getItem("mood");   // stored mood key
  const savedTheme= localStorage.getItem("theme");  // stored theme key
  if (savedMood) setMood(savedMood);                // restore mood UI + music
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggleBtn.textContent = "☀ Light Mode";
  }
};
moodButtons.forEach(button => {
  button.addEventListener("click", () => {
    const mood = button.getAttribute("data-mood"); // e.g. "happy"
    setMood(mood);
    localStorage.setItem("mood", mood);            // persist last mood
  });
});
saveQuoteBtn.addEventListener("click", () => {
  const customQuote = customQuoteInput.value.trim();
  const currentMood = localStorage.getItem("mood");
  if (customQuote && currentMood) {
    localStorage.setItem(`quote-${currentMood}`, customQuote);
    setMood(currentMood);         // refresh display to show saved custom quote
    customQuoteInput.value = "";  // clear input
    alert("Custom quote saved!");
  } else {
    alert("Please select a mood and enter a quote.");
  }
});

themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggleBtn.textContent = isDark ? "☀ Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

/* ============================
   Volume control: live update audio element volume
   ============================ */
volumeControl.addEventListener("input", () => {
  bgMusic.volume = volumeControl.value;
});

/* ============================
   Stop music: pause & reset playback position
   ============================ */
stopMusicBtn.addEventListener("click", () => {
  bgMusic.pause();
  bgMusic.currentTime = 0;
});

/* ============================
   Play music for mood (auto-play may be blocked by browser)
   ============================ */
function playMusic(mood) {
  bgMusic.src = moods[mood].music;           // point audio to file path
  bgMusic.volume = volumeControl.value;      // respect selected volume
  bgMusic.play().catch(() => {
    // Many browsers prevent autoplay without user gesture;
    // fallback: just fail silently (console) so UI still works.
    console.log("Autoplay blocked by browser — user gesture required to play audio.");
  });
}

/* ============================
   Compose shareable text with emoji & quote
   ============================ */
function getMoodText() {
  const currentMood = localStorage.getItem("mood");
  if (!currentMood) return "";
  const savedCustomQuote = localStorage.getItem(`quote-${currentMood}`);
  const quote = savedCustomQuote || moods[currentMood].quote;
  return `${moods[currentMood].emoji} Mood: ${currentMood.charAt(0).toUpperCase() + currentMood.slice(1)}\n"${quote}"`;
}

/* ============================
   Sharing: WhatsApp, Twitter, Copy
   ============================ */
shareWhatsappBtn.addEventListener("click", () => {
  const text = encodeURIComponent(getMoodText());
  if (text) window.open(`https://wa.me/?text=${text}`, "_blank");
});
shareTwitterBtn.addEventListener("click", () => {
  const text = encodeURIComponent(getMoodText());
  if (text) window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
});
copyQuoteBtn.addEventListener("click", () => {
  const text = getMoodText();
  if (text) {
    navigator.clipboard.writeText(text)
      .then(() => alert("Quote copied to clipboard!"))
      .catch(() => alert("Failed to copy."));
  }
});

/* ============================
   Main UI updater: sets classes, text, animations, plays music
   ============================ */
function setMood(mood) {
  // load custom quote (if any)
  const savedCustomQuote = localStorage.getItem(`quote-${mood}`);

  // remove any previous mood class from body and add current mood class
  document.body.classList.remove(...Object.keys(moods));
  document.body.classList.add(mood);

  // restart fade-in animation by removing/forcing reflow/adding class
  moodTitle.classList.remove("fade-in");
  quoteText.classList.remove("fade-in");
  void moodTitle.offsetWidth; // force reflow to restart CSS animation

  // Update display texts
  moodTitle.textContent = `${moods[mood].emoji} You are feeling ${mood.charAt(0).toUpperCase() + mood.slice(1)}`;
  quoteText.textContent = savedCustomQuote || moods[mood].quote;

  // add animation class back
  moodTitle.classList.add("fade-in");
  quoteText.classList.add("fade-in");

  // attempt to play mood music
  playMusic(mood);
}
