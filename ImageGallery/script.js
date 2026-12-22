
document.addEventListener("DOMContentLoaded", () => {

  // PAGE LOADER
  const loader = document.getElementById("pageLoader");

  window.addEventListener("load", () => {
    loader.classList.add("hide");
  });

  setTimeout(() => {
    loader.classList.add("hide");
  }, 2000);


  // ELEMENTS
  const cards = [...document.querySelectorAll(".gallery-card")];
  const filterButtons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("searchInput");
  const noResults = document.getElementById("noResults");

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCategory = document.getElementById("lightboxCategory");
  const lightboxCounter = document.getElementById("lightboxCounter");

  const closeButton = document.getElementById("closeLightbox");
  const previousButton = document.getElementById("prevBtn");
  const nextButton = document.getElementById("nextBtn");

  let currentFilter = "all";
  let currentIndex = 0;
  let visibleCards = [];


  // FILTER + SEARCH
  function filterGallery() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    cards.forEach(card => {
      const category = card.dataset.category;
      const title = card.dataset.title.toLowerCase();

      const matchesCategory =
        currentFilter === "all" || category === currentFilter;

      const matchesSearch = title.includes(searchTerm);

      card.classList.toggle(
        "hidden",
        !(matchesCategory && matchesSearch)
      );
    });

    visibleCards = cards.filter(card => !card.classList.contains("hidden"));

    noResults.classList.toggle("show", visibleCards.length === 0);
  }


  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));

      button.classList.add("active");
      currentFilter = button.dataset.filter;

      filterGallery();
    });
  });

  searchInput.addEventListener("input", filterGallery);


  // OPEN LIGHTBOX
  function openLightbox(index) {
    visibleCards = cards.filter(card => !card.classList.contains("hidden"));

    if (index < 0 || index >= visibleCards.length) return;

    currentIndex = index;
    updateLightbox();

    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }


  // UPDATE LIGHTBOX CONTENT
  function updateLightbox() {
    const card = visibleCards[currentIndex];

    if (!card) return;

    const image = card.querySelector("img");

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = card.dataset.title;
    lightboxCategory.textContent = card.dataset.category.toUpperCase();

    lightboxCounter.textContent =
      `${String(currentIndex + 1).padStart(2, "0")} / ${String(visibleCards.length).padStart(2, "0")}`;
  }


  // CLOSE LIGHTBOX
  function closeLightbox() {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }


  // NEXT IMAGE
  function nextImage() {
    if (!visibleCards.length) return;

    currentIndex = (currentIndex + 1) % visibleCards.length;
    updateLightbox();
  }


  // PREVIOUS IMAGE
  function previousImage() {
    if (!visibleCards.length) return;

    currentIndex =
      (currentIndex - 1 + visibleCards.length) % visibleCards.length;

    updateLightbox();
  }


  // CLICK ON GALLERY IMAGE
  cards.forEach(card => {
    card.addEventListener("click", () => {
      visibleCards = cards.filter(
        item => !item.classList.contains("hidden")
      );

      const index = visibleCards.indexOf(card);
      openLightbox(index);
    });
  });


  // BUTTON EVENTS
  closeButton.addEventListener("click", closeLightbox);
  nextButton.addEventListener("click", nextImage);
  previousButton.addEventListener("click", previousImage);


  // CLICK OUTSIDE IMAGE TO CLOSE
  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });


  // KEYBOARD CONTROLS
  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") {
      closeLightbox();
    }

    if (event.key === "ArrowRight") {
      nextImage();
    }

    if (event.key === "ArrowLeft") {
      previousImage();
    }
  });


  // INITIALIZE
  filterGallery();

});
