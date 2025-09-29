import { Challenge } from "@/components/ChallengeCard";
import { ColorOption } from "@/components/challenges/ColorChallenge";
import { EmojiPuzzle } from "@/components/challenges/EmojiChallenge";

export const CHALLENGES: Challenge[] = [
  {
    id: 'typing',
    title: 'Speed Typing',
    description: 'Type as many words as possible in one minute.',
    type: 'typing',
    difficulty: 'medium',
  },
  {
    id: 'clicking',
    title: 'Precision Clicking',
    description: 'Click on moving targets as quickly as you can.',
    type: 'clicking',
    difficulty: 'easy',
  },
  {
    id: 'memory',
    title: 'Pattern Memory',
    description: 'Match all pairs of colors using your memory.',
    type: 'memory',
    difficulty: 'hard',
  },
  {
    id: 'math',
    title: 'Quick Math',
    description: 'Solve as many simple math equations as possible.',
    type: 'math',
    difficulty: 'medium',
  },
  {
    id: 'emoji',
    title: 'Emoji Pictionary',
    description: 'Guess the phrase from a sequence of emojis.',
    type: 'emoji',
    difficulty: 'hard',
  },
  {
    id: 'word',
    title: 'Find the Hidden Word',
    description: 'Unscramble letters to find the hidden word.',
    type: 'word',
    difficulty: 'medium',
  },
  {
    id: 'color',
    title: 'Match the Colors',
    description: 'Select the actual color, not the text displayed.',
    type: 'color',
    difficulty: 'easy',
  }
];

export const TYPING_WORDS = [
    'challenge', 'minute', 'quick', 'typing', 'speed', 
    'keyboard', 'practice', 'improve', 'skill', 'game',
    'focus', 'rhythm', 'finger', 'position', 'accuracy',
    'developer', 'program', 'function', 'variable', 'object',
    'interface', 'component', 'react', 'javascript', 'typescript',
    'database', 'algorithm', 'browser', 'framework', 'library',
    'constant', 'promise', 'async', 'await', 'string',
    'number', 'boolean', 'array', 'method', 'property',
    'computer', 'network', 'system', 'hardware', 'software',
    'virtual', 'digital', 'analog', 'binary', 'hexadecimal',
    'encryption', 'password', 'protocol', 'server', 'client',
    'memory', 'processor', 'storage', 'monitor', 'device',
    'peripheral', 'input', 'output', 'graphics', 'audio',
    'video', 'connect', 'download', 'upload', 'buffer',
    'driver', 'kernel', 'command', 'terminal', 'console',
    'script', 'module', 'package', 'directory', 'folder',
    'document', 'element', 'attribute', 'syntax', 'semantic',
    'query', 'endpoint', 'request', 'response', 'token',
    'cookie', 'session', 'cache', 'debug', 'compile',
    'runtime', 'version', 'update', 'patch', 'release',
    'deploy', 'integrate', 'automate', 'optimize', 'refactor',
    'iterate', 'agile', 'sprint', 'backlog', 'feature'
];

export const WORDS_CHALLENGE = [
  'REACT', 'JAVASCRIPT', 'PROGRAMMING', 'DEVELOPER', 'CODE',
  'ALGORITHM', 'FUNCTION', 'VARIABLE', 'CHALLENGE', 'INTERFACE',
  'COMPONENT', 'FRAMEWORK', 'MODULE', 'DATABASE', 'SERVER',
  'CLIENT', 'WEBSITE', 'APPLICATION', 'SOFTWARE', 'BROWSER',
  'NETWORK', 'SECURITY', 'DESIGN', 'KEYBOARD', 'MOUSE',
  'SCREEN', 'ROUTER', 'TESTING', 'LIBRARY', 'ENGINE',
  'GAME', 'MOBILE', 'DESKTOP', 'CONSOLE', 'CLOUD',
  'STORAGE', 'MEMORY', 'PROCESSOR', 'GRAPHICS', 'AUDIO'
];

export const EMOJI_PUZZLES: EmojiPuzzle[] = [
  { emojis: "🌍 🌪️ 🏠 👠", answer: "wizard of oz", hint: "famous movie" },
  { emojis: "🧠 🍽️", answer: "brain food", hint: "something nutritious" },
  { emojis: "🏃 💰", answer: "run for your money", hint: "idiom" },
  { emojis: "🔔 🏫 👩‍🏫", answer: "school bell", hint: "heard at school" },
  { emojis: "🔥 🧯", answer: "firefighter", hint: "profession" },
  { emojis: "☕ 💔", answer: "coffee break", hint: "work perk" },
  { emojis: "📱 💔 🔋", answer: "low battery", hint: "device warning" },
  { emojis: "👁️ 🌊 🏊‍♀️", answer: "swimming pool", hint: "where people swim" },
  { emojis: "🍎 📱 💻", answer: "apple", hint: "tech company" },
  { emojis: "🎬 🌟", answer: "movie star", hint: "celebrity" },
  { emojis: "🦇 👨", answer: "batman", hint: "superhero" },
  { emojis: "🕸️ 👨", answer: "spiderman", hint: "superhero" },
  { emojis: "☀️ 🌙", answer: "day and night", hint: "time periods" },
  { emojis: "🏠 🏠 🏠", answer: "home sweet home", hint: "saying about residence" },
  { emojis: "🐱 🐭", answer: "cat and mouse", hint: "classic duo" },
  { emojis: "🐶 🦴", answer: "dog bone", hint: "pet treat" },
  { emojis: "🌧️ 🌈", answer: "after the storm", hint: "weather idiom" },
  { emojis: "🔑 🏰", answer: "key to the castle", hint: "idiom about access" },
  { emojis: "⏰ 💰", answer: "time is money", hint: "business saying" },
  { emojis: "🎮 🕹️", answer: "video game", hint: "entertainment" }
];

export const COLOR_OPTIONS: ColorOption[] = [
  { name: 'RED', value: 'rgb(239, 68, 68)' },
  { name: 'BLUE', value: 'rgb(59, 130, 246)' },
  { name: 'GREEN', value: 'rgb(34, 197, 94)' },
  { name: 'YELLOW', value: 'rgb(234, 179, 8)' },
  { name: 'PURPLE', value: 'rgb(168, 85, 247)' },
  { name: 'ORANGE', value: 'rgb(249, 115, 22)' },
  { name: 'PINK', value: 'rgb(236, 72, 153)' },
  { name: 'BROWN', value: 'rgb(120, 53, 15)' },
];