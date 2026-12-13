/**
 * Single source of truth for identity, contact and copy that appears in several places
 * (hero, about, contact, résumé page, JSON-LD). Edit here, and every page updates.
 */
export type Cluster = 'retrieval' | 'vision' | 'edge' | 'adaptation' | 'agents';

export const profile = {
  name: 'Taher Panbiharwala',
  first: 'Taher',
  last: 'Panbiharwala',
  role: 'AI engineer',
  eyebrow: "ai engineer · vit '27",
  intro:
    'AI engineer working on LLMs, retrieval and computer vision. B.Tech CSE at VIT Vellore, graduating 2027.',
  description:
    'Taher Panbiharwala — AI engineer building retrieval systems, computer-vision pipelines and edge-deployed language models. B.Tech CSE at VIT Vellore.',
  location: 'Vellore, India',
  status: 'Open to internships in robot-learning data & video understanding',

  email: 'taher.panbiharwala2005@gmail.com',
  phone: '+916261067701',
  phoneDisplay: '+91 62610 67701',

  links: {
    github: 'https://github.com/TaherPanbiharwala',
    linkedin: 'https://www.linkedin.com/in/taher-panbiharwala-5b78ba278/',
    huggingface: 'https://huggingface.co/TaherPanbiharwala',
  },
  resumePdf: '/resume/Taher_Panbiharwala_Resume.pdf',

  education: {
    school: 'Vellore Institute of Technology',
    short: 'VIT Vellore',
    degree: 'B.Tech, Computer Science and Engineering',
    start: 'Aug 2023',
    end: 'Aug 2027',
    cgpa: '8.71',
  },

  focus: ['LLMs and RAG', 'computer vision', 'edge inference', 'multi-agent systems'],

  bio: [
    "I'm a computer science undergraduate at Vellore Institute of Technology who likes building AI systems that hold up outside the notebook: retrieval pipelines that cite their sources, vision pipelines that turn raw first-person video into clean training data, and small language models tuned to run fast on modest hardware.",
    'Most recently I was an AI intern at Xibotix, where I built an offline RAG assistant for a humanoid robot — Qwen 2.5 served through llama.cpp, grounded in a curated knowledge base, with end-to-end latency cut from 3–5 s to 1.5–3 s.',
    "Lately I've been shipping open work: EgoAnnotate, an egocentric-video annotation pipeline and public dataset for robotics research, and CompanyBrain, a multi-tenant RAG platform that reaches 91.46% strict Recall-All@5 on LongMemEval-S.",
  ],

  /** Hero taglines; each one steers the query field to its cluster and links to the evidence. */
  taglines: [
    { text: 'I build retrieval systems that cite their sources.', cluster: 'retrieval', href: '/projects/companybrain' },
    { text: 'I turn first-person video into robot-ready data.', cluster: 'vision', href: '/projects/egoannotate' },
    { text: 'I make small language models fast enough for the edge.', cluster: 'edge', href: '/#experience' },
    { text: 'I adapt vision models from the lab to the field.', cluster: 'adaptation', href: '/projects/plant-disease' },
    { text: 'I design agents that take your order — literally.', cluster: 'agents', href: '/projects/ai-waiter' },
  ] satisfies { text: string; cluster: Cluster; href: string }[],
} as const;

export const clusterLabels: Record<Cluster, string> = {
  retrieval: 'retrieval',
  vision: 'vision',
  edge: 'edge',
  adaptation: 'adaptation',
  agents: 'agents',
};
