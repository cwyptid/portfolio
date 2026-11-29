(function () {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const storedMotion = localStorage.getItem("motion");
  let paused = storedMotion ? storedMotion === "paused" : reduceMotion;

  const toggles = document.querySelectorAll("[data-motion-toggle]");
  const gifs = document.querySelectorAll("img[data-animated]");

  gifs.forEach((img) => {
    img.dataset.still = img.getAttribute("src");
  });

  function apply() {
    document.documentElement.dataset.motion = paused ? "paused" : "playing";

    gifs.forEach((img) => {
      img.src = paused ? img.dataset.still : img.dataset.animated;
    });

    const label = `${paused ? "Play" : "Pause"} animations`;
    toggles.forEach((button) => {
      const icon = button.querySelector("i");
      icon.classList.toggle("fa-pause", !paused);
      icon.classList.toggle("fa-play", paused);
      button.querySelector("span").textContent = label;
      button.title = label;
    });

    document.dispatchEvent(
      new CustomEvent("motionchange", { detail: { paused } }),
    );
  }

  toggles.forEach((button) => {
    button.addEventListener("click", (event) => {
      paused = !paused;
      localStorage.setItem("motion", paused ? "paused" : "playing");
      apply();
      if (event.detail !== 0) button.blur();
    });
  });

  apply();
})();
