const brandPanel = document.querySelector('.brand-panel');
const plantGallery = document.querySelector('.plant-gallery');
const motionTargets = [brandPanel, plantGallery].filter(Boolean);

const plantVideo = document.querySelector('.plant-video video');
if (plantVideo) {
  plantVideo.muted = true;
  plantVideo.loop = true;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const playVisibleVideo = () => {
    if (!reducedMotion.matches && !document.hidden) {
      plantVideo.play().catch(() => {});
    }
  };
  let videoVisible = false;
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(([entry]) => {
      videoVisible = entry.isIntersecting;
      if (videoVisible) playVisibleVideo();
      else plantVideo.pause();
    }, { threshold: 0.25 });
    videoObserver.observe(plantVideo);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) plantVideo.pause();
    else if (videoVisible) playVisibleVideo();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) plantVideo.pause();
    else if (videoVisible) playVisibleVideo();
  });
}

if (motionTargets.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.15 });

  for (const target of motionTargets) {
    target.classList.add('is-pending');
    observer.observe(target);
  }
}

const silo = document.querySelector('[data-silo-stage]');
if (silo) {
  const section = silo.closest('.silo-feature');
  const video = silo.querySelector('[data-silo-video]');
  const source = video.querySelector('source');
  const photos = [...silo.querySelectorAll('[data-silo-photo]')];
  const count = silo.querySelector('[data-silo-count]');
  const caption = silo.querySelector('[data-silo-caption]');
  const carousel = silo.querySelector('[data-silo-carousel]');
  const progress = silo.querySelector('[data-silo-progress]');
  const toggle = silo.querySelector('[data-silo-toggle]');
  const selectors = [...section.querySelectorAll('[data-silo-select]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const captions = ['Silo y mixer en nuestra planta', 'El silo desde otra perspectiva', 'Vista aérea de las instalaciones'];
  const interval = 6000;
  const transitionDuration = 1050;
  let active = 0;
  let visible = false;
  let userPaused = reduced.matches;
  let interacting = false;
  let timer = null;
  let transitionTimer = null;
  let metaTimer = null;
  let interactionTimer = null;
  let touchStartX = null;

  video.muted = true;
  video.loop = true;
  section.classList.add('has-motion');
  const updatePlayback = () => {
    if (visible && !document.hidden && !reduced.matches) {
      plantVideo?.pause();
      video.play().catch(() => {});
    } else video.pause();
  };
  const stopPhotos = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    silo.classList.remove('is-playing');
  };
  const refreshToggle = () => {
    const paused = userPaused || reduced.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Reanudar reproducción automática' : 'Pausar reproducción automática');
    toggle.querySelector('.silo-stage__toggle-label').textContent = paused ? 'Reanudar' : 'Pausar';
    toggle.querySelector('[aria-hidden="true"]').textContent = paused ? '▶' : 'Ⅱ';
    toggle.disabled = reduced.matches;
    if (reduced.matches) toggle.title = 'La reproducción automática está desactivada por tu preferencia de movimiento reducido';
    else toggle.removeAttribute('title');
  };
  const canAutoPlay = () => visible && !document.hidden && !reduced.matches && !userPaused && !interacting && !carousel.matches(':hover') && !carousel.matches(':focus-within');
  const startPhotos = () => {
    stopPhotos();
    refreshToggle();
    if (!canAutoPlay()) return;
    progress.style.animation = 'none';
    progress.offsetWidth;
    progress.style.animation = '';
    silo.classList.add('is-playing');
    timer = setTimeout(() => showPhoto(active + 1, true), interval);
  };
  const showPhoto = (index, automatic = false) => {
    if (transitionTimer) clearTimeout(transitionTimer);
    if (metaTimer) clearTimeout(metaTimer);
    const previous = photos[active];
    active = (index + photos.length) % photos.length;
    const next = photos[active];
    photos.forEach((photo) => photo.classList.remove('is-entering', 'is-leaving'));
    if (previous !== next && !reduced.matches) {
      previous.classList.remove('is-active');
      previous.classList.add('is-leaving');
      next.classList.remove('is-active');
      next.classList.add('is-entering');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        next.classList.add('is-active');
        next.classList.remove('is-entering');
      }));
      transitionTimer = setTimeout(() => previous.classList.remove('is-leaving'), transitionDuration);
    } else {
      photos.forEach((photo, i) => photo.classList.toggle('is-active', i === active));
    }
    const nextCount = `${String(active + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    count.classList.add('is-changing');
    caption.classList.add('is-changing');
    metaTimer = setTimeout(() => {
      count.textContent = nextCount;
      caption.textContent = captions[active];
      count.classList.remove('is-changing');
      caption.classList.remove('is-changing');
    }, reduced.matches ? 0 : 160);
    if (!automatic) interacting = true;
    startPhotos();
  };
  const resumeAfterInteraction = () => {
    if (interactionTimer) clearTimeout(interactionTimer);
    interactionTimer = setTimeout(() => {
      interacting = false;
      startPhotos();
    }, 2400);
  };
  silo.querySelector('[data-silo-prev]').addEventListener('click', () => showPhoto(active - 1));
  silo.querySelector('[data-silo-next]').addEventListener('click', () => showPhoto(active + 1));
  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    interacting = false;
    startPhotos();
  });
  carousel.addEventListener('mouseenter', () => { interacting = true; stopPhotos(); });
  carousel.addEventListener('mouseleave', () => { interacting = false; startPhotos(); });
  carousel.addEventListener('focusin', () => { interacting = true; stopPhotos(); });
  carousel.addEventListener('focusout', () => setTimeout(() => {
    if (!carousel.matches(':focus-within')) { interacting = false; startPhotos(); }
  }, 0));
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(active + (event.key === 'ArrowRight' ? 1 : -1));
      resumeAfterInteraction();
    }
  });
  carousel.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') touchStartX = event.clientX;
  }, { passive: true });
  carousel.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || touchStartX === null) return;
    const delta = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) > 45) showPhoto(active + (delta < 0 ? 1 : -1));
    resumeAfterInteraction();
  }, { passive: true });
  selectors.forEach((button) => button.addEventListener('click', () => {
    if (button.classList.contains('is-active')) return;
    video.pause();
    source.src = button.dataset.src;
    video.poster = button.dataset.poster;
    video.load();
    selectors.forEach((item) => {
      const selected = item === button;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    updatePlayback();
  }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      if (visible) section.classList.add('is-ready');
      updatePlayback();
      startPhotos();
    }, { threshold: [0, 0.25, 0.5, 1] }).observe(silo);
  } else { visible = true; section.classList.add('is-ready'); }
  document.addEventListener('visibilitychange', () => { updatePlayback(); startPhotos(); });
  reduced.addEventListener('change', () => {
    if (reduced.matches) userPaused = true;
    refreshToggle();
    updatePlayback();
    startPhotos();
  });
  refreshToggle();
  if (!('IntersectionObserver' in window)) startPhotos();
}
