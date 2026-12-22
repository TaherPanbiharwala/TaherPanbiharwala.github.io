/**
 * Manoo (Xibotix) facts, transcribed by hand from https://github.com/TaherPanbiharwala/xibotix at commit 089e9af
 * (pushed Feb 6 2026; first commit Dec 8 2025). Files: manu_ai_offline/manoo_loop.py, rag_ollama.py,
 * build_rag_index.py, stt/stt.py, tts/audio_play_stream.py, llm/prompt_prefix, llm/prompt_suffix, rag.txt,
 * test_vllm_mac.py, manoo.py, test.py and README.md. Rule texts are quoted or closely paraphrased from the prompts.
 *
 * Generated next to this file by `npm run data:xibotix` (tools/prepare_xibotix.py):
 *   retrieval.json  top 5 matches per preset question, re-computed with the robot's embedding model
 *   stats.json      counts, verbatim example pairs and one chat example
 *   mouth.json      the 0–180 mouth-servo value for every 10 ms of the repo's voice clip
 * Nothing on the page comes from running a language model.
 */

export const REPO = 'https://github.com/TaherPanbiharwala/xibotix';
export const SOURCE_COMMIT = '089e9af';
export const VOICE_SRC = '/xibotix/manoo-voice.mp3';

/** The final set-up (rag_ollama.py, manoo_loop.py, README). */
export const final = {
  model: 'Qwen 2.5 1.5B Instruct',
  quant: '4-bit (Q4_K_M) GGUF file of about 1 GB',
  server: 'llama.cpp server with every layer on the M1 GPU (-ngl 99)',
  context: 4096,
  topK: 5,
  embedding: 'all-MiniLM-L6-v2',
  dims: 384,
  stt: 'Vosk, Indian-English model',
  sttRate: 16000,
  tts: 'Piper, en_US-ryan-high voice',
} as const;

/** How the design evolved, oldest first (manoo.py + test.py, rag.txt, rag_ollama.py; test_vllm_mac.py on the side). */
export const versions = [
  {
    title: 'Gemma 2B on Ollama',
    sub: 'the whole company fact sheet pasted into every prompt',
    kind: 'input' as const,
  },
  {
    title: 'Qwen 2.5 3B on Ollama',
    sub: 'retrieval added: the five closest pairs go in with each question',
  },
  {
    title: 'Qwen 2.5 1.5B on llama.cpp',
    sub: '4-bit, every layer on the M1 GPU',
    kind: 'output' as const,
  },
];

/** The behaviour rules every request carries (llm/prompt_prefix, rules 1–7). */
export const rules = [
  'Answer in one clear sentence, or two or three short ones if asked for detail.',
  'Never diagnose, prescribe, or suggest clinical settings such as angles, torque or exercise plans.',
  'Leave every medical decision, device setting or symptom question to a doctor or physiotherapist.',
  'Stay with Xibotix and its three devices, and refuse anything else.',
  'Never invent products, grants, investors, certifications or clinical claims.',
  'Never promise a cure or a recovery time.',
];

/** The three fixed replies (prompt_suffix rules 5–7 and the fallback in rag_ollama.py). */
export const fixedReplies = [
  {
    id: 'refuse',
    name: 'Refuse',
    reply: 'I do not have information on that.',
    when: 'For anything outside the company and its devices: stock tips, phone or car repairs, knee problems.',
  },
  {
    id: 'clinician',
    name: 'Refer to a clinician',
    reply: 'Only your clinician can decide the right settings and plan based on your condition.',
    when: 'For which device, which settings, how long, how often, or how soon someone will recover.',
  },
  {
    id: 'stop',
    name: 'Stop therapy',
    reply: 'Stop therapy and contact a medical professional immediately.',
    when: 'For warning signs during therapy.',
  },
] as const;

/** prompt_suffix rule 6. */
export const warningSigns = [
  'pain',
  'sharp discomfort',
  'severe stiffness',
  'swelling',
  'redness',
  'numbness',
  'spasms',
  'tremors',
  'locking',
  'unusual sounds',
];

/** rag_ollama.py is_greeting(): these skip the model and get a fixed introduction. */
export const greetings = ['hi', 'hello', 'hey', 'hola', 'namaste', 'hi manoo', 'hello manoo'];

/** The devices Manoo explains, in the order of the recovery stages it describes (llm/prompt_context). */
export const devices = [
  { title: 'ExoCarp', sub: 'moves the wrist for the patient · before they can move it' },
  { title: 'Gyrosphere', sub: 'trains and measures wrist movement · once they can move it' },
  { title: 'ExoFist', sub: 'a glove that copies the healthy hand onto the weaker one' },
];

/** "What's next" (the first four follow from gaps on this page; the last two are from the repo's README). */
export const next = [
  {
    title: 'A test set',
    text: 'Questions with expected answers, including medical and off-topic ones, to measure how often the rules hold.',
  },
  {
    title: 'Timing logs',
    text: 'Keep the retrieval, generation and total time of every answer, so speed figures come with data.',
  },
  {
    title: 'A similarity cut-off',
    text: 'When even the closest pair is a weak match, skip the model and refuse instead of guessing.',
  },
  {
    title: 'A face that reacts',
    text: 'Use the emotion label to change the robot’s expression, not only its mouth.',
  },
  {
    title: 'Vision',
    text: 'Let Manoo see as well as hear. The README lists speech and vision input as future work.',
  },
  {
    title: 'More knowledge',
    text: 'A larger knowledge base, re-indexed whenever the company’s facts change.',
  },
];

export const credits = [
  { what: 'Language model', who: 'Qwen 2.5 1.5B Instruct', href: 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF', note: 'Qwen team, Alibaba' },
  { what: 'Model server', who: 'llama.cpp', href: 'https://github.com/ggml-org/llama.cpp', note: 'runs GGUF models on the Mac’s GPU' },
  { what: 'Vector store', who: 'ChromaDB', href: 'https://github.com/chroma-core/chroma', note: 'holds the 405 embedded pairs' },
  { what: 'Embeddings', who: 'all-MiniLM-L6-v2', href: 'https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2', note: 'sentence-transformers' },
  { what: 'Speech to text', who: 'Vosk', href: 'https://alphacephei.com/vosk/', note: 'offline, Indian-English model' },
  { what: 'Text to speech', who: 'Piper', href: 'https://github.com/rhasspy/piper', note: 'offline neural voices' },
  {
    what: 'Voice',
    who: 'en_US-ryan-high',
    href: 'https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ryan/high',
    note: 'trained on the RyanSpeech dataset · CC BY-NC-SA 4.0',
  },
];
