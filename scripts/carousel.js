const wrap = (i, l) => ((i % l) + l) % l;
const sourceFor = (image) =>
  image.still &&
  (document.documentElement.dataset.motion === "paused" ||
    document.readyState !== "complete")
    ? image.still
    : image.src;
const IMAGES = [
  {
    src: "./images/illustrations/sal.webp",
    thumb: "./images/illustrations/sal-thumb.webp",
    still: "./images/illustrations/sal-still.webp",
    alt: "Sal Fisher from Sally Face; looping gif illustration",
  },
  {
    src: "./images/illustrations/sneak.png",
    thumb: "./images/illustrations/sneak-thumb.webp",
    alt: "Cute toast bear illustration",
  },
  {
    src: "./images/illustrations/mushguy.webp",
    thumb: "./images/illustrations/mushguy-thumb.webp",
    still: "./images/illustrations/mushguy-still.webp",
    alt: "A cute mushroom guy who lifts his head to reveal an uglier mushroom guy underneath; looping illustration",
  },
  {
    src: "./images/illustrations/friend.webp",
    thumb: "./images/illustrations/friend-thumb.webp",
    still: "./images/illustrations/friend-still.webp",
    alt: "Black blood oozing out to reveal a yellow-eyed creature with a white grin; looping illustration",
  },
  {
    src: "./images/illustrations/tamas.png",
    thumb: "./images/illustrations/tamas-thumb.webp",
    alt: "Kuchipatchi and Mametchi Tamagotchi illustrations",
  },
  {
    src: "./images/illustrations/prince.webp",
    thumb: "./images/illustrations/prince-thumb.webp",
    still: "./images/illustrations/prince-still.webp",
    alt: "Ralsei from Deltarune; looping gif illustration",
    natural: true,
  },
  {
    src: "./images/illustrations/pupy.webp",
    thumb: "./images/illustrations/pupy-thumb.webp",
    still: "./images/illustrations/pupy-still.webp",
    alt: "Weird puppy from space with several legs; looping gif illustration",
    natural: true,
  },
  {
    src: "./images/illustrations/snooby.png",
    thumb: "./images/illustrations/snooby-thumb.webp",
    alt: "Snoopy from Peanuts illustration",
  },
  {
    src: "./images/illustrations/finn.png",
    thumb: "./images/illustrations/finn-thumb.webp",
    alt: "Finn the Human from Adventure Time illustration",
  },
];

class Carousel {
  #root;
  #track;
  #buttons = [];
  #images = [];
  #indexMap = new WeakMap();
  #prev;
  #next;
  #displayImg;
  #currentIndex = 0;
  #prevButton;
  #controller = new AbortController();

  #keyActions = {
    ArrowLeft: () => this.#set(this.#currentIndex - 1),
    ArrowRight: () => this.#set(this.#currentIndex + 1),
    Home: () => this.#set(0),
    End: () => this.#set(this.#buttons.length - 1),
  };

  constructor(root, images) {
    this.#root = root;
    this.#track = root.querySelector(".carousel-track");
    this.#prev = root.querySelector(".prev");
    this.#next = root.querySelector(".next");
    this.#displayImg = root.querySelector(".carousel-display img");

    if (!this.#track || !this.#displayImg || !images?.length) return;

    this.#images = images;
    this.#buildSlides();
    this.#init();
    this.#render();
  }

  #buildSlides() {
    const frag = document.createDocumentFragment();

    this.#buttons = this.#images.map((image, i) => {
      const li = document.createElement("li");
      li.className = "scroll-element carousel-item";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scroll-btn carousel-button scroll-button";
      btn.setAttribute("aria-pressed", "false");
      const thumbnail = Object.assign(new Image(), {
        loading: "lazy",
        src: image.thumb,
        alt: image.alt,
        className: "thumbnail",
      });
      btn.append(thumbnail);

      li.append(btn);
      frag.append(li);
      this.#indexMap.set(btn, i);
      return btn;
    });

    this.#track.replaceChildren(frag);
  }

  #set(index) {
    if (!this.#buttons.length) return;
    const next = wrap(index, this.#buttons.length);
    if (next === this.#currentIndex) return;
    this.#currentIndex = next;
    this.#render();
  }

  #scroll(btn) {
    const { clientWidth } = this.#track;
    const left = btn.offsetLeft - (clientWidth / 2 - btn.offsetWidth / 2);
    this.#track.scrollTo({ left, behavior: "smooth" });
  }

  #updateDisplayImage(image) {
    this.#displayImg.src = sourceFor(image);
    this.#displayImg.alt = image.alt;
    this.#displayImg.classList.toggle("is-natural", !!image.natural);
    this.#preloadNext();
  }

  #preloadNext() {
    if (document.readyState !== "complete") return;
    const next =
      this.#images[wrap(this.#currentIndex + 1, this.#images.length)];
    if (next) new Image().src = sourceFor(next);
  }

  #updateMotion = () => {
    this.#displayImg.src = sourceFor(this.#images[this.#currentIndex]);
    this.#preloadNext();
  };

  #render() {
    const btn = this.#buttons[this.#currentIndex];
    const image = this.#images[this.#currentIndex];
    if (!btn || !image) return;

    this.#prevButton?.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-pressed", "true");

    this.#updateDisplayImage(image);
    this.#scroll(btn);
    this.#prevButton = btn;
  }

  #handleTrackClick = ({ target }) => {
    const btn = target.closest("button");
    if (!btn) return;
    const index = this.#indexMap.get(btn);
    if (index !== undefined) this.#set(index);
  };

  #handleKeyDown = (e) => {
    const action = this.#keyActions[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  };

  #handleWheel = (e) => {
    if (e.deltaY !== 0 && e.deltaX === 0) {
      window.scrollBy({ top: e.deltaY, behavior: "instant" });
      e.preventDefault();
    }
  };

  #init() {
    const { signal } = this.#controller;
    this.#track.addEventListener("click", this.#handleTrackClick, { signal });
    this.#track.addEventListener("wheel", this.#handleWheel, {
      signal,
      passive: false,
    });
    this.#prev?.addEventListener(
      "click",
      () => this.#set(this.#currentIndex - 1),
      { signal },
    );
    this.#next?.addEventListener(
      "click",
      () => this.#set(this.#currentIndex + 1),
      { signal },
    );
    this.#root.addEventListener("keydown", this.#handleKeyDown, { signal });
    document.addEventListener("motionchange", this.#updateMotion, { signal });
    window.addEventListener("load", this.#updateMotion, { signal });
  }
}

document
  .querySelectorAll(".carousel-wrapper")
  .forEach((el) => new Carousel(el, IMAGES));
