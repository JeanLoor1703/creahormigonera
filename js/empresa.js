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
  const selectors = [...section.querySelectorAll('[data-silo-select]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const captions = ['Silo y mixer en nuestra planta', 'El silo desde otra perspectiva', 'Vista aérea de las instalaciones'];
  let active = 0;
  let visible = false;
  let timer = null;

  video.muted = true;
  video.loop = true;
  const updatePlayback = () => {
    if (visible && !document.hidden && !reduced.matches) {
      plantVideo?.pause();
      video.play().catch(() => {});
    } else video.pause();
  };
  const stopPhotos = () => { if (timer) clearInterval(timer); timer = null; };
  const showPhoto = (index) => {
    active = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => photo.classList.toggle('is-active', i === active));
    count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    caption.textContent = captions[active];
  };
  const startPhotos = () => {
    stopPhotos();
    if (visible && !document.hidden && !reduced.matches && !silo.matches(':hover') && !silo.matches(':focus-within')) {
      timer = setInterval(() => showPhoto(active + 1), 4500);
    }
  };
  silo.querySelector('[data-silo-prev]').addEventListener('click', () => { showPhoto(active - 1); stopPhotos(); });
  silo.querySelector('[data-silo-next]').addEventListener('click', () => { showPhoto(active + 1); stopPhotos(); });
  silo.addEventListener('mouseenter', stopPhotos);
  silo.addEventListener('mouseleave', startPhotos);
  silo.addEventListener('focusin', stopPhotos);
  silo.addEventListener('focusout', () => setTimeout(startPhotos, 0));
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
      if (visible && !reduced.matches) section.classList.add('is-ready');
      updatePlayback();
      startPhotos();
    }, { threshold: [0, 0.25, 0.5, 1] }).observe(silo);
  }
  document.addEventListener('visibilitychange', () => { updatePlayback(); startPhotos(); });
  reduced.addEventListener('change', () => { updatePlayback(); startPhotos(); });
}
