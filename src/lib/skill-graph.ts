/**
 * Skill ↔ project graph, laid out at BUILD time with d3-force. The browser receives plain SVG
 * (no d3, no layout cost) and a ~2 KB script for highlighting. d3-force v3 uses a seeded random
 * source, so the layout is identical on every build.
 */
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force';
import type { SimulationLinkDatum, SimulationNodeDatum } from 'd3-force';
import { getSkill, skillShort, type Category } from '@/data/skills';
import { getArchive, getExperience, getProjects, projectHref } from './content';

export type NodeKind = 'flagship' | 'role' | 'archive' | 'skill';

export interface GraphNode extends SimulationNodeDatum {
  id: string;
  label: string;
  kind: NodeKind;
  href?: string;
  category?: Category;
  r: number;
  degree: number;
  neighbors: string[];
}
export interface GraphLink {
  a: string;
  b: string;
}
export interface Layout {
  width: number;
  height: number;
  nodes: (GraphNode & { x: number; y: number })[];
  links: { a: string; b: string; x1: number; y1: number; x2: number; y2: number }[];
}

export async function buildGraph() {
  const [projects, roles, archive] = await Promise.all([getProjects(), getExperience(), getArchive()]);
  const owners = [
    ...projects.map((p) => ({ id: `p:${p.id}`, label: p.data.title, kind: 'flagship' as const, href: projectHref(p), skills: p.data.skills })),
    ...roles.map((r) => ({ id: `p:${r.id}`, label: `${r.data.org} (intern)`, kind: 'role' as const, href: '/#experience', skills: r.data.skills })),
    ...archive
      .filter((a) => a.data.skills.length > 0)
      .map((a) => ({ id: `p:${a.id}`, label: a.data.title, kind: 'archive' as const, href: a.data.repo, skills: a.data.skills })),
  ];

  const links: GraphLink[] = [];
  const skillIds = new Set<string>();
  for (const o of owners) {
    for (const s of o.skills) {
      skillIds.add(s);
      links.push({ a: o.id, b: `s:${s}` });
    }
  }

  const degree = new Map<string, number>();
  const neighbors = new Map<string, string[]>();
  for (const { a, b } of links) {
    degree.set(a, (degree.get(a) ?? 0) + 1);
    degree.set(b, (degree.get(b) ?? 0) + 1);
    neighbors.set(a, [...(neighbors.get(a) ?? []), b]);
    neighbors.set(b, [...(neighbors.get(b) ?? []), a]);
  }

  const nodes: GraphNode[] = [
    ...owners.map((o) => ({
      id: o.id,
      label: o.label,
      kind: o.kind,
      href: o.href,
      r: o.kind === 'flagship' ? 9 : o.kind === 'role' ? 8 : 5.5,
      degree: degree.get(o.id) ?? 0,
      neighbors: neighbors.get(o.id) ?? [],
    })),
    ...[...skillIds].map((s) => {
      const id = `s:${s}`;
      const deg = degree.get(id) ?? 0;
      return {
        id,
        label: skillShort(s),
        kind: 'skill' as const,
        category: getSkill(s).category as Category,
        r: 3.2 + 1.5 * Math.sqrt(deg),
        degree: deg,
        neighbors: neighbors.get(id) ?? [],
      };
    }),
  ];
  return { nodes, links };
}

/** Run the force simulation for a given canvas size and clamp everything inside it. */
export function layout(graph: { nodes: GraphNode[]; links: GraphLink[] }, width: number, height: number): Layout {
  const nodes = graph.nodes.map((n) => ({ ...n }));
  const simLinks: SimulationLinkDatum<GraphNode>[] = graph.links.map((l) => ({ source: l.a, target: l.b }));
  const aspect = width / height;

  forceSimulation(nodes)
    .force(
      'link',
      forceLink<GraphNode, SimulationLinkDatum<GraphNode>>(simLinks)
        .id((d) => d.id)
        .distance((l) => ((l.source as GraphNode).kind === 'archive' ? 52 : 74))
        .strength(0.45),
    )
    .force('charge', forceManyBody<GraphNode>().strength((d) => (d.kind === 'skill' ? -120 : -380)))
    .force('collide', forceCollide<GraphNode>((d) => d.r + (d.kind === 'skill' ? 9 : d.kind === 'archive' ? 14 : 22)).iterations(3))
    .force('x', forceX(width / 2).strength(aspect >= 1 ? 0.06 / Math.max(1, aspect / 1.6) : 0.09 * Math.max(1, 1 / aspect / 1.2)))
    .force('y', forceY(height / 2).strength(aspect >= 1 ? 0.09 * Math.max(1, aspect / 1.2) : 0.06 / Math.max(1, 1 / aspect / 1.6)))
    .stop()
    .tick(500);

  // fit the result into the box (keeping aspect), leaving room for labels
  const pad = 46;
  const xs = nodes.map((n) => n.x!);
  const ys = nodes.map((n) => n.y!);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((width - 2 * pad) / (maxX - minX || 1), (height - 2 * pad) / (maxY - minY || 1));
  const ox = (width - (maxX - minX) * s) / 2;
  const oy = (height - (maxY - minY) * s) / 2;
  const placed = nodes.map((n) => ({ ...n, x: ox + (n.x! - minX) * s, y: oy + (n.y! - minY) * s }));
  const at = new Map(placed.map((n) => [n.id, n]));

  return {
    width,
    height,
    nodes: placed,
    links: graph.links.map(({ a, b }) => ({ a, b, x1: at.get(a)!.x, y1: at.get(a)!.y, x2: at.get(b)!.x, y2: at.get(b)!.y })),
  };
}
