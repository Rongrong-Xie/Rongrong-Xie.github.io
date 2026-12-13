(() => {
  const video = document.getElementById("xiaoshutong-video");
  const translation = document.getElementById("xiaoshutong-translation");
  const subtitles = video?.querySelector('track[srclang="en"]');
  if (!subtitles || !translation) return;

  const track = subtitles.track;
  const prompt = translation.textContent;
  const languages = document.getElementById("xiaoshutong-audio");
  let pendingPosition = null;
  track.mode = "hidden";

  function showTranslation() {
    const cue = track.activeCues?.[0];
    if (cue) {
      translation.textContent = cue.text.replace(/\n/g, " ");
    } else if (track.mode === "disabled") {
      translation.textContent = "Select English subtitles in the video controls.";
    } else {
      translation.textContent = video.currentTime === 0 ? prompt : "";
    }
  }

  track.addEventListener("cuechange", showTranslation);
  video.textTracks.addEventListener("change", showTranslation);
  video.addEventListener("seeked", showTranslation);
  subtitles.addEventListener("error", () => {
    translation.textContent = "English subtitles could not be loaded.";
  });

  if (!languages) return;
  languages.hidden = false;
  languages.addEventListener("change", ({target}) => {
    if (!target.checked) return;
    const shouldResume = !video.paused && !video.ended;
    pendingPosition = video.ended ? 0 : pendingPosition ?? video.currentTime;
    if (pendingPosition > 0) video.preload = "metadata";
    video.src = target.value;
    video.load();
    if (shouldResume) video.play().catch(() => {});
  });

  video.addEventListener("loadedmetadata", () => {
    if (pendingPosition === null) return;
    if (pendingPosition > 0) video.currentTime = Math.min(pendingPosition, video.duration);
    pendingPosition = null;
  });
})();
