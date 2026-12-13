import { onPage } from '../lifecycle';

/** Hover readout for the 21-keypoint diagram: one point's published x, y, z, or a whole finger's index range. */
onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-keypoints]');
  if (!root) return;
  const svg = root.querySelector<SVGSVGElement>('[data-kp-svg]');
  const readout = root.querySelector<HTMLElement>('[data-kp-readout]');
  const raw = root.querySelector('[data-kp-data]')?.textContent;
  if (!svg || !readout || !raw) return;
  const data = JSON.parse(raw) as {
    points: number[][];
    joints: string[];
    groups: { id: string; range: string }[];
  };
  const initial = readout.innerHTML;
  const f = (v: number, d = 4) => v.toFixed(d);

  const clear = () => {
    delete svg.dataset.active;
    svg.querySelectorAll('.is-hot').forEach((n) => n.classList.remove('is-hot'));
    root.querySelectorAll('[data-kp-group]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    readout.innerHTML = initial;
  };

  const showPoint = (i: number) => {
    clear();
    const [x, y, z] = data.points[i];
    const g = svg.querySelector<SVGGElement>(`.pt[data-i="${i}"]`);
    g?.classList.add('is-hot');
    const name = i === 0 ? 'wrist' : `${g?.dataset.g} ${data.joints[i]}`;
    // values are numbers and fixed joint names from our own JSON, so building HTML here is safe
    readout.innerHTML = `landmark ${i} · ${name}<br>x ${f(x)} &nbsp; y ${f(y)} &nbsp; z ${f(z, 5)}`;
  };

  const showGroup = (id: string) => {
    clear();
    svg.dataset.active = id;
    const grp = data.groups.find((g) => g.id === id);
    root.querySelector(`[data-kp-group="${id}"]`)?.setAttribute('aria-pressed', 'true');
    const idx = grp?.range.split('–').map(Number) ?? [0];
    const n = idx.length > 1 ? idx[1] - idx[0] + 1 : 1;
    readout.textContent = `${id} · landmarks ${grp?.range} · ${n} point${n > 1 ? 's' : ''} × 3 values = ${n * 3} numbers`;
  };

  svg.addEventListener(
    'pointerover',
    (e) => {
      const pt = (e.target as Element).closest<SVGGElement>('.pt');
      if (pt?.dataset.i) showPoint(Number(pt.dataset.i));
    },
    { signal },
  );
  svg.addEventListener('pointerleave', clear, { signal });

  root.querySelectorAll<HTMLButtonElement>('[data-kp-group]').forEach((btn) => {
    const id = btn.dataset.kpGroup as string;
    btn.addEventListener('pointerenter', () => showGroup(id), { signal });
    btn.addEventListener('focus', () => showGroup(id), { signal });
    btn.addEventListener('click', () => showGroup(id), { signal });
    btn.addEventListener('pointerleave', clear, { signal });
    btn.addEventListener('blur', clear, { signal });
  });
});
