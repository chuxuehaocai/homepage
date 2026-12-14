(() => {
  const load = image => {
    image.src = image.dataset.src;
    delete image.dataset.src;
  };
  const previews = document.querySelectorAll('.image-card-preview');
  if (!('IntersectionObserver' in window)) {
    previews.forEach(preview => load(preview.querySelector('img')));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      load(target.querySelector('img'));
    }
  }, { rootMargin: '120px' });
  previews.forEach(preview => observer.observe(preview));
})();
