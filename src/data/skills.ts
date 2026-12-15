/**
 * Skills taxonomy. Projects, experience and archive entries reference these ids; the content
 * schemas reject unknown ids, so the project pages and résumé can never drift from the evidence.
 * `resume: true` marks the skills listed on the PDF résumé (rendered by /resume in this order).
 */
export const categories = {
  language: 'Programming languages',
  ml: 'AI and machine learning',
  framework: 'Frameworks and libraries',
  tool: 'Tools and infrastructure',
} as const;

export type Category = keyof typeof categories;

export const skills = [
  // languages
  { id: 'python', label: 'Python', category: 'language', resume: true },
  { id: 'cpp', label: 'C++', category: 'language', resume: true },
  { id: 'csharp', label: 'C#', category: 'language', resume: true },
  { id: 'java', label: 'Java', category: 'language', resume: true },
  { id: 'sql', label: 'SQL', category: 'language', resume: true },
  { id: 'typescript', label: 'TypeScript', category: 'language', resume: false },
  { id: 'javascript', label: 'JavaScript', category: 'language', resume: false },

  // AI / ML
  { id: 'llms', label: 'Large Language Models (LLMs)', short: 'LLMs', category: 'ml', resume: true },
  { id: 'rag', label: 'Retrieval-Augmented Generation (RAG)', short: 'RAG', category: 'ml', resume: true },
  { id: 'graphrag', label: 'GraphRAG', category: 'ml', resume: true },
  { id: 'fine-tuning', label: 'Fine-Tuning', category: 'ml', resume: true },
  { id: 'computer-vision', label: 'Computer Vision', category: 'ml', resume: true },
  { id: 'vlms', label: 'Vision-Language Models (VLMs)', short: 'VLMs', category: 'ml', resume: true },
  { id: 'multi-agent', label: 'Multi-Agent Systems', category: 'ml', resume: true },
  { id: 'prompt-engineering', label: 'Prompt Engineering', category: 'ml', resume: true },
  { id: 'hybrid-search', label: 'Hybrid search', category: 'ml', resume: false },
  { id: 'transfer-learning', label: 'Transfer learning', category: 'ml', resume: false },
  { id: 'classical-ml', label: 'Classical ML', category: 'ml', resume: false },

  // frameworks & libraries
  { id: 'pytorch', label: 'PyTorch', category: 'framework', resume: true },
  { id: 'tensorflow', label: 'TensorFlow', category: 'framework', resume: true },
  { id: 'keras', label: 'Keras', category: 'framework', resume: true },
  { id: 'transformers', label: 'Hugging Face Transformers', short: 'HF Transformers', category: 'framework', resume: true },
  { id: 'langchain', label: 'LangChain', category: 'framework', resume: true },
  { id: 'langgraph', label: 'LangGraph', category: 'framework', resume: true },
  { id: 'mediapipe', label: 'MediaPipe', category: 'framework', resume: true },
  { id: 'opencv', label: 'OpenCV', category: 'framework', resume: true },
  { id: 'pydantic', label: 'Pydantic', category: 'framework', resume: true },
  { id: 'llama-cpp', label: 'llama.cpp', category: 'framework', resume: true },
  { id: 'unity', label: 'Unity', category: 'framework', resume: false },
  { id: 'xr-toolkit', label: 'XR Interaction Toolkit', short: 'XR Toolkit', category: 'framework', resume: false },
  { id: 'fastapi', label: 'FastAPI', category: 'framework', resume: false },
  { id: 'flask', label: 'Flask', category: 'framework', resume: false },
  { id: 'streamlit', label: 'Streamlit', category: 'framework', resume: false },

  // tools
  { id: 'git', label: 'Git', category: 'tool', resume: true },
  { id: 'docker', label: 'Docker', category: 'tool', resume: true },
  { id: 'jupyter', label: 'Jupyter Notebook', short: 'Jupyter', category: 'tool', resume: true },
  { id: 'ffmpeg', label: 'FFmpeg', category: 'tool', resume: true },
  { id: 'postgresql', label: 'PostgreSQL', category: 'tool', resume: true },
  { id: 'sqlite', label: 'SQLite', category: 'tool', resume: true },
  { id: 'pgvector', label: 'pgvector', category: 'tool', resume: false },
  { id: 'chromadb', label: 'ChromaDB', category: 'tool', resume: false },
  { id: 'hf-hub', label: 'Hugging Face Hub', category: 'tool', resume: false },
  { id: 'blender', label: 'Blender', category: 'tool', resume: false },
] as const satisfies readonly {
  id: string;
  label: string;
  short?: string;
  category: Category;
  resume: boolean;
}[];

export type Skill = (typeof skills)[number];
export type SkillId = Skill['id'];

export const SKILL_IDS = skills.map((s) => s.id) as [SkillId, ...SkillId[]];

const byId = new Map<string, Skill>(skills.map((s) => [s.id, s]));
export const getSkill = (id: string): Skill => {
  const skill = byId.get(id);
  if (!skill) throw new Error(`Unknown skill id "${id}"`);
  return skill;
};
/** Compact label for chips and graph nodes. */
export const skillShort = (id: string): string => {
  const s = getSkill(id);
  return 'short' in s ? s.short : s.label;
};
