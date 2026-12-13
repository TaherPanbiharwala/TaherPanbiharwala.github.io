/**
 * Interactions for the server-rendered skill graph: neighbourhood highlight on hover/tap,
 * category filters, and the graph | list toggle. Layout happened at build time.
 */
import { navigate } from 'astro:transitions/client';
import { onPage } from './lifecycle';

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-graph-root]');
  if (!root) return;
  const info = root.querySelector<HTMLElement>('[data-graph-info]')!;
  const defaultInfo = info.innerHTML;
  const svgs = [...root.querySelectorAll<SVGSVGElement>('[data-graph]')];
  let filter = 'all';
  let pinned: string | null = null; // tapped node on touch devices
  let lastPointer = 'mouse'; // `click` is not a PointerEvent in every browser, so remember pointerdown's type

  const kindLabel: Record<string, string> = {
    flagship: 'project',
    role: 'experience',
    archive: 'archive repo',
    skill: 'skill',
  };

  const focus = (id: string | null) => {
    for (const svg of svgs) {
      svg.classList.toggle('is-focus', !!id);
      const lit = new Set<string>();
      svg.querySelectorAll<SVGLineElement>('.edges line').forEach((l) => {
        const on = !!id && (l.dataset.a === id || l.dataset.b === id);
        l.classList.toggle('is-on', on);
        if (on) {
          lit.add(l.dataset.a!);
          lit.add(l.dataset.b!);
        }
      });
      svg.querySelectorAll<SVGGElement>('.node').forEach((n) => n.classList.toggle('is-on', !!id && (n.dataset.id === id || lit.has(n.dataset.id!))));
    }
    if (!id) {
      info.innerHTML = defaultInfo;
      return;
    }
    const node = svgs[0].querySelector<SVGGElement>(`.node[data-id="${CSS.escape(id)}"]`);
    if (!node) return;
    const names = [...svgs[0].querySelectorAll<SVGLineElement>('.edges line')]
      .filter((l) => l.dataset.a === id || l.dataset.b === id)
      .map((l) => (l.dataset.a === id ? l.dataset.b! : l.dataset.a!))
      .map((other) => svgs[0].querySelector<SVGGElement>(`.node[data-id="${CSS.escape(other)}"]`)?.dataset.label ?? '')
      .sort();
    info.innerHTML = `<b>${escape(node.dataset.label!)}</b> · ${kindLabel[node.dataset.kind!]} · ${names.length} link${names.length === 1 ? '' : 's'}: ${names.map(escape).join(', ')}`;
  };

  const applyFilter = () => {
    for (const svg of svgs) {
      const dim = new Set<string>();
      svg.querySelectorAll<SVGGElement>('.node').forEach((n) => {
        const off = filter !== 'all' && n.dataset.kind === 'skill' && n.dataset.cat !== filter;
        n.classList.toggle('is-dim', off);
        if (off) dim.add(n.dataset.id!);
      });
      svg.querySelectorAll<SVGLineElement>('.edges line').forEach((l) => l.classList.toggle('is-dim', dim.has(l.dataset.b!)));
    }
    root.querySelectorAll<HTMLElement>('[data-list-cat]').forEach((el) => el.classList.toggle('is-dim', filter !== 'all' && el.dataset.listCat !== filter));
  };

  for (const svg of svgs) {
    svg.addEventListener('pointerdown', (e) => (lastPointer = e.pointerType), { signal });
    svg.addEventListener(
      'pointerover',
      (e) => {
        if ((e as PointerEvent).pointerType === 'touch') return;
        const node = (e.target as Element).closest<SVGGElement>('.node');
        if (node) focus(node.dataset.id!);
      },
      { signal },
    );
    svg.addEventListener(
      'pointerleave',
      () => {
        if (!pinned) focus(null);
      },
      { signal },
    );
    svg.addEventListener(
      'click',
      (e) => {
        const node = (e.target as Element).closest<SVGGElement>('.node');
        if (!node) {
          pinned = null;
          return focus(null);
        }
        const id = node.dataset.id!;
        // first tap highlights, second tap on a project follows its link
        if (node.dataset.href && (pinned === id || lastPointer !== 'touch')) {
          const href = node.dataset.href;
          return href.startsWith('http') ? window.open(href, '_blank', 'noopener') : navigate(href);
        }
        pinned = id;
        focus(id);
      },
      { signal },
    );
  }

  root.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) =>
    btn.addEventListener(
      'click',
      () => {
        filter = btn.dataset.filter!;
        root.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        applyFilter();
      },
      { signal },
    ),
  );

  root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) =>
    btn.addEventListener(
      'click',
      () => {
        const view = btn.dataset.view!;
        root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        root.querySelectorAll<HTMLElement>('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== view));
      },
      { signal },
    ),
  );
});
