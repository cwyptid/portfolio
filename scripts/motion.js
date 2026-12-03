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

  function swapImages() {
    const animate = !paused && document.readyState === "complete";
    gifs.forEach((img) => {
      img.src = animate ? img.dataset.animated : img.dataset.still;
    });
  }

  function apply() {
    document.documentElement.dataset.motion = paused ? "paused" : "playing";
    swapImages();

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
  window.addEventListener("load", () => {
    if (!paused) swapImages();
  });
})();
