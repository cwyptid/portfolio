(function () {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const storedMotion = localStorage.getItem("motion");
  let motionPaused = storedMotion ? storedMotion === "paused" : reduceMotion;
  const players = [];

  const preloads = new Map();
  const nearScreen = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        nearScreen.unobserve(entry.target);
        preloads.get(entry.target).forEach((src) => {
          const img = new Image();
          img.src = src;
        });
        preloads.delete(entry.target);
      });
    },
    { rootMargin: "1250px 0px" },
  );

  function preloadWhenNear(element, sources) {
    preloads.set(element, sources);
    nearScreen.observe(element);
  }

  function showPauseState(button, paused) {
    const icon = button.querySelector("i");
    const label = paused ? "Play" : "Pause";
    icon.classList.toggle("fa-pause", !paused);
    icon.classList.toggle("fa-play", paused);
    button.setAttribute("aria-label", label);
    button.title = label;
  }

  // Art that flips between frames, some with a rain button on their figure
  document.querySelectorAll("img[data-frames]").forEach((img) => {
    const normalFrames = img.dataset.frames.split(" ");
    const rainFrames = img.dataset.framesRain
      ? img.dataset.framesRain.split(" ")
      : normalFrames;
    const figure = img.closest("[data-sprite]");
    const rainButton = figure && figure.querySelector('[data-action="rain"]');
    let frame = 0;
    let rain = false;
    let timer = null;

    preloadWhenNear(img, normalFrames.concat(rainFrames));

    function draw() {
      const frames = rain ? rainFrames : normalFrames;
      img.src = frames[frame % frames.length];
    }

    if (rainButton) {
      rainButton.addEventListener("click", () => {
        rain = !rain;
        rainButton.setAttribute("aria-pressed", String(rain));
        draw();
      });
    }

    if (normalFrames.length > 1) {
      players.push((paused) => {
        clearInterval(timer);
        if (paused) return;
        timer = setInterval(() => {
          frame += 1;
          draw();
        }, 1000 / 3);
      });
    }
  });

  // Sprites played back to back, with the one on screen highlighted
  document.querySelectorAll("[data-seq]").forEach((seq) => {
    const img = seq.querySelector("[data-seq-img]");
    const pauseButton = seq.querySelector('[data-action="pause"]');
    const steps = Array.from(seq.querySelectorAll("[data-step]"));
    const queue = [];
    let position = 0;
    let paused = true;
    let timer = null;

    preloadWhenNear(
      img,
      steps.flatMap((step) => step.dataset.frames.split(" ")),
    );

    steps.forEach((step, index) => {
      const frames = step.dataset.frames.split(" ");
      const ms = 1000 / Number(step.dataset.fps);
      const loops = Number(step.dataset.loops || 1);
      const duration = Number(step.dataset.duration || 0);
      if (duration) {
        let remaining = duration;
        for (let n = 0; remaining > 0; n += 1) {
          const shown = Math.min(ms, remaining);
          queue.push({ src: frames[n % frames.length], ms: shown, index });
          remaining -= shown;
        }
        return;
      }
      for (let n = 0; n < loops; n += 1) {
        frames.forEach((src) => queue.push({ src, ms, index }));
      }
    });

    function show() {
      const current = queue[position];
      img.src = current.src;
      steps.forEach((step, index) => {
        step.classList.toggle("is-playing", index === current.index);
      });
    }

    function next() {
      clearTimeout(timer);
      if (paused) return;
      timer = setTimeout(() => {
        position = (position + 1) % queue.length;
        show();
        next();
      }, queue[position].ms);
    }

    function setPaused(value) {
      paused = value;
      if (pauseButton) showPauseState(pauseButton, paused);
      next();
    }

    if (pauseButton) {
      pauseButton.addEventListener("click", () => setPaused(!paused));
    }

    show();
    players.push(setPaused);
  });

  document.querySelectorAll("main video").forEach((video) => {
    players.push((paused) => {
      if (paused) video.pause();
      else video.play().catch(() => {});
    });
  });

  const motionToggle = document.querySelector(".motion-toggle");

  function applyMotion() {
    players.forEach((setPaused) => setPaused(motionPaused));
    if (!motionToggle) return;
    const label = motionPaused ? "Play animations" : "Pause animations";
    const icon = motionToggle.querySelector("i");
    icon.classList.toggle("fa-pause", !motionPaused);
    icon.classList.toggle("fa-play", motionPaused);
    motionToggle.querySelector("span").textContent = label;
    motionToggle.title = label;
  }

  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      motionPaused = !motionPaused;
      localStorage.setItem("motion", motionPaused ? "paused" : "playing");
      applyMotion();
    });
  }

  applyMotion();

  const tocToggle = document.querySelector(".toc-toggle");
  if (tocToggle) {
    const toc = tocToggle.closest(".toc");
    const setOpen = (open) => {
      tocToggle.setAttribute("aria-expanded", String(open));
    };

    tocToggle.addEventListener("click", () => {
      setOpen(tocToggle.getAttribute("aria-expanded") !== "true");
    });

    toc.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (!toc.contains(event.target)) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (toc.contains(document.activeElement)) tocToggle.focus();
      setOpen(false);
    });
  }
})();
