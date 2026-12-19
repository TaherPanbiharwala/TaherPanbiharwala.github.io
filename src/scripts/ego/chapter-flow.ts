import { onPage, prefersReducedMotion } from '../lifecycle';

// Let chapters settle near their starts until the reader reaches the end or opts out.
onPage((signal) => {
  const chapters = document.querySelectorAll<HTMLElement>('.ego-chapter');
  const last = chapters[chapters.length - 1];
  if (!last || prefersReducedMotion()) return;

  const root = document.documentElement;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ego-free-scroll';
  button.textContent = 'Free scrolling';
  button.setAttribute('aria-label', 'Turn off chapter snapping and scroll freely');

  const end = document.createElement('span');
  end.setAttribute('aria-hidden', 'true');
  last.append(end);
  document.body.append(button);
  root.classList.add('ego-chapter-snap');

  const free = () => {
    root.classList.remove('ego-chapter-snap');
    observer.disconnect();
    button.remove();
    end.remove();
  };
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) free();
  });
  observer.observe(end);
  button.addEventListener('click', free, { signal });
  signal.addEventListener('abort', free, { once: true });
});
