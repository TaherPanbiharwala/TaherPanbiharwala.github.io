/**
 * Single source of truth for identity, contact and copy that appears in several places
 * (home intro, résumé page, footer, JSON-LD). Edit here, and every page updates.
 */

export const profile = {
  name: 'Taher Panbiharwala',
  first: 'Taher',
  last: 'Panbiharwala',
  role: 'AI engineer',
  /** The line under the name on the home page. */
  subtitle: "Computer Science undergraduate, VIT Vellore ('27). Vellore, India.",
  intro:
    'AI engineer working on LLMs, retrieval and computer vision. B.Tech CSE at VIT Vellore, graduating 2027.',
  description:
    'Taher Panbiharwala — computer science student at VIT Vellore working on egocentric video, robot-learning data and retrieval systems.',
  location: 'Vellore, India',
  status:
    "I'm looking for internships in robot learning, video understanding, and applied LLM systems. If you're working on something similar, feel free to reach out by email.",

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

  bio: [
    "I'm a B.Tech student in Computer Science and Engineering at VIT Vellore, graduating in 2027. I'm interested in physical AI, especially the vision pipelines behind robot learning and how egocentric video datasets can translate human movement to robots.",
    "My recent projects are EgoAnnotate, an open-source pipeline and public dataset on Hugging Face that turns head-mounted video into hand-landmark and action labels for robotics research. I also built CompanyBrain, a multi-tenant retrieval platform that ingests a team's documents, meetings and files. It then combines keyword and vector search to return cited answers strictly scoped by database-enforced workspace permissions.",
    'Before that, in winter 2025, I interned at Xibotix, a VIT TBI startup, where I built an offline assistant for a humanoid robot that answered company-related questions at IIT Bombay Techfest. It used RAG with Qwen 2.5 running locally through llama.cpp, and cut response latency from 3–5 seconds to 1.5–3 seconds.',
    'In summer 2024, I attended two summer schools: one at NUS in Singapore, where I learned the fundamentals of deep learning and my team built a deepfake detection project, and a VR summer school in France, where I learned how VR works and built a Picasso-inspired scene exploring what it would feel like to live inside his world.',
  ],

  interests: [
    'Embodied AI',
    'Robot Learning',
    'Video Understanding',
    'Vision-Language Models',
    'Multimodal Learning',
  ],
} as const;
