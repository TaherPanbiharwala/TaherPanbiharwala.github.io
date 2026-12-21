import { onPage } from '../lifecycle';

/**
 * Turns the explorer's question list into tabs: one recorded answer visible at a time, arrow keys move between
 * questions (WAI-ARIA tabs pattern, automatic activation). Without this script every answer stays listed.
 */
onPage((signal) => {
  document.querySelectorAll<HTMLElement>('[data-cb-explorer]').forEach((root) => {
    const list = root.querySelector<HTMLElement>('[data-ex-list]');
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-ex-tab]')];
    const panels = [...root.querySelectorAll<HTMLElement>('[data-ex-panel]')];
    if (!list || tabs.length === 0) return;

    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', 'vertical');
    tabs.forEach((t) => t.setAttribute('role', 'tab'));
    panels.forEach((p) => p.setAttribute('role', 'tabpanel'));

    const select = (i: number, focus = false) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) {
        tabs[i].focus();
        tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i), { signal });
      t.addEventListener(
        'keydown',
        (e) => {
          const last = tabs.length - 1;
          const next =
            e.key === 'ArrowDown' || e.key === 'ArrowRight'
              ? (i === last ? 0 : i + 1)
              : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
                ? (i === 0 ? last : i - 1)
                : e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? last
                    : -1;
          if (next < 0) return;
          e.preventDefault();
          select(next, true);
        },
        { signal },
      );
    });

    select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
  });
});
