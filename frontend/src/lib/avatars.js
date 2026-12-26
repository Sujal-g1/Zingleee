const svgToDataUrl = (svg) =>
    `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
  
  const charAvatar = ({ bg1, bg2, skin, hair, moodFace, accessory = "" }) =>
    svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="100%" stop-color="${bg2}"/>
          </linearGradient>
        </defs>
        <rect width="128" height="128" rx="64" fill="url(#bg)"/>
        <circle cx="64" cy="142" r="46" fill="${skin}" opacity="0.92"/>
        <circle cx="64" cy="142" r="46" fill="${hair}" opacity="0.22"/>
        <!-- Ears -->
        <circle cx="31" cy="67" r="8" fill="${skin}"/>
        <circle cx="97" cy="67" r="8" fill="${skin}"/>
        <!-- Head -->
        <rect x="35" y="29" width="58" height="66" rx="29" fill="${skin}"/>
        <!-- Hair fringe -->
        <path d="M34 56c2-24 18-35 30-35 15 0 29 10 30 35-9-11-18-15-29-12-11 3-20 7-31 12z" fill="${hair}"/>
        ${accessory}
        ${moodFace}
      </svg>
    `);
  
  export const AVATAR_CATEGORIES = [
    { id: "recent", label: "Recent" },
    { id: "energy", label: "Energy" },
    { id: "focus", label: "Focus" },
    { id: "chill", label: "Chill" },
    { id: "night", label: "Night" },
  ];
  
  const MOOD_TO_CATEGORY = {
    Hyped: "energy",
    Sunny: "energy",
    Caffeinated: "energy",
    "On It": "energy",
    Chaotic: "energy",
  
    "Locked In": "focus",
    "In Flow": "focus",
    Gaming: "focus",
    Curious: "focus",
    Thinking: "focus",
    Busy: "focus",
  
    Chill: "chill",
    Cozy: "chill",
    Vibing: "chill",
    Unbothered: "chill",
    Grateful: "chill",
    Shy: "chill",
  
    Dreamy: "night",
    Sleepy: "night",
    Zen: "night",
    Inspired: "night",
    AFK: "night",
  };
  
  export const getAvatarCategory = (avatar) =>
    avatar?.category || MOOD_TO_CATEGORY[avatar?.mood] || "chill";
  
  export const PRESET_AVATARS = [
    {
      id: "milo-hyped",
      label: "Milo",
      mood: "Hyped",
      category: "energy",
      moodTag: "⚡",
      statusHint: "Ready to ship & roll",
      promptHint: "energetic character with bright rim lighting and lively expression",
      url: charAvatar({
        bg1: "#312e81",
        bg2: "#7c6af7",
        skin: "#fde68a",
        hair: "#1e1b4b",
        moodFace: `
          <circle cx="51" cy="63" r="4.2" fill="#0f172a"/>
          <circle cx="77" cy="63" r="4.2" fill="#0f172a"/>
          <circle cx="52.5" cy="61.5" r="1.4" fill="#fff"/>
          <circle cx="78.5" cy="61.5" r="1.4" fill="#fff"/>
          <path d="M45 55l9-4M83 55l-9-4" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M54 75c3 7 17 7 20 0z" fill="#fb7185"/>
        `,
      }),
    },
    {
      id: "sora-chill",
      label: "Sora",
      mood: "Chill",
      category: "chill",
      moodTag: "🎧",
      statusHint: "Lo-fi beats & coasting",
      promptHint: "relaxed portrait wearing headphones with soft cyan glow",
      url: charAvatar({
        bg1: "#0f766e",
        bg2: "#22d3ee",
        skin: "#fed7aa",
        hair: "#0f172a",
        accessory: `
          <path d="M31 64V54a33 33 0 0 1 66 0v10" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
          <rect x="25" y="57" width="11" height="20" rx="5.5" fill="#06b6d4"/>
          <rect x="92" y="57" width="11" height="20" rx="5.5" fill="#06b6d4"/>
        `,
        moodFace: `
          <path d="M46 63q5 3 10 0" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M72 63q5 3 10 0" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M56 76q8 5 16 0" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "nyx-focused",
      label: "Nyx",
      mood: "Locked In",
      category: "focus",
      moodTag: "🕶️",
      statusHint: "Zero distractions",
      promptHint: "sleek focused portrait with dark shades and rose neon accent",
      url: charAvatar({
        bg1: "#4c0519",
        bg2: "#f43f5e",
        skin: "#f5d0fe",
        hair: "#18181b",
        accessory: `
          <rect x="41" y="56" width="20" height="12" rx="4" fill="#09090b" stroke="#fda4af" stroke-width="1.5"/>
          <rect x="67" y="56" width="20" height="12" rx="4" fill="#09090b" stroke="#fda4af" stroke-width="1.5"/>
          <line x1="61" y1="61" x2="67" y2="61" stroke="#fda4af" stroke-width="2"/>
        `,
        moodFace: `
          <path d="M56 77q8 3 16 0" fill="none" stroke="#18181b" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "kiko-cozy",
      label: "Kiko",
      mood: "Cozy",
      category: "chill",
      moodTag: "🍵",
      statusHint: "Warm tea & quiet chats",
      promptHint: "cozy pastel character with rosy cheeks and soft lighting",
      url: charAvatar({
        bg1: "#064e3b",
        bg2: "#34d399",
        skin: "#fde68a",
        hair: "#3f2e21",
        moodFace: `
          <path d="M46 64q5-5 10 0" fill="none" stroke="#1f2937" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M72 64q5-5 10 0" fill="none" stroke="#1f2937" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="46" cy="71" r="4" fill="#fda4af" opacity="0.65"/>
          <circle cx="82" cy="71" r="4" fill="#fda4af" opacity="0.65"/>
          <path d="M58 76q6 5 12 0" fill="none" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "sol-spark",
      label: "Sol",
      mood: "Sunny",
      category: "energy",
      moodTag: "☀️",
      statusHint: "Bright & optimistic",
      promptHint: "sunlit cheerful portrait with warm amber sky tones",
      url: charAvatar({
        bg1: "#78350f",
        bg2: "#fbbf24",
        skin: "#ffedd5",
        hair: "#451a03",
        moodFace: `
          <circle cx="51" cy="62" r="3.8" fill="#1c1917"/>
          <circle cx="77" cy="62" r="3.8" fill="#1c1917"/>
          <path d="M52 74q12 11 24 0" fill="none" stroke="#1c1917" stroke-width="2.7" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "astra-dreamy",
      label: "Astra",
      mood: "Dreamy",
      category: "night",
      moodTag: "🌙",
      statusHint: "Daydreaming in orbit",
      promptHint: "ethereal starry portrait with soft indigo halo",
      url: charAvatar({
        bg1: "#1e1b4b",
        bg2: "#6366f1",
        skin: "#e0e7ff",
        hair: "#312e81",
        accessory: `
          <circle cx="96" cy="34" r="6" fill="#fef08a" opacity="0.9"/>
        `,
        moodFace: `
          <circle cx="51" cy="63" r="3.5" fill="#0f172a"/>
          <circle cx="77" cy="63" r="3.5" fill="#0f172a"/>
          <circle cx="64" cy="76" r="4.5" fill="none" stroke="#0f172a" stroke-width="2.2"/>
        `,
      }),
    },
    {
      id: "kairo-flow",
      label: "Kairo",
      mood: "In Flow",
      category: "focus",
      moodTag: "💻",
      statusHint: "Shipping & heads down",
      promptHint: "focused developer character with glowing visor glasses, soft cyan rim light",
      url: charAvatar({
        bg1: "#083344",
        bg2: "#06b6d4",
        skin: "#fde68a",
        hair: "#0f172a",
        accessory: `
          <rect x="40" y="57" width="48" height="13" rx="6" fill="#082f49" stroke="#67e8f9" stroke-width="1.8"/>
          <line x1="46" y1="63" x2="58" y2="63" stroke="#22d3ee" stroke-width="2.2"/>
          <line x1="70" y1="63" x2="82" y2="63" stroke="#22d3ee" stroke-width="2.2"/>
        `,
        moodFace: `
          <path d="M55 78q9 4 18 0" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "nori-sleepy",
      label: "Nori",
      mood: "Sleepy",
      category: "night",
      moodTag: "🥱",
      statusHint: "Running on low battery",
      promptHint: "sleepy cozy character yawning under starry night sky, pastel indigo tones",
      url: charAvatar({
        bg1: "#1e1b4b",
        bg2: "#4f46e5",
        skin: "#f5d0fe",
        hair: "#312e81",
        accessory: `
          <path d="M90 36h11l-9 9h11" fill="none" stroke="#c7d2fe" stroke-width="2" stroke-linecap="round"/>
        `,
        moodFace: `
          <path d="M45 63q5 3 10 0M73 63q5 3 10 0" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="64" cy="77" rx="5" ry="6.5" fill="#1e1b4b" opacity="0.85"/>
        `,
      }),
    },
    {
      id: "jinx-chaotic",
      label: "Jinx",
      mood: "Chaotic",
      category: "energy",
      moodTag: "😈",
      statusHint: "About to drop a hot take",
      promptHint: "mischievous playful character with neon magenta highlights, energetic grin",
      url: charAvatar({
        bg1: "#4c0519",
        bg2: "#e11d48",
        skin: "#ffedd5",
        hair: "#18181b",
        moodFace: `
          <path d="M44 56l11 5M84 56l-11 5" stroke="#18181b" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="51" cy="64" r="3.8" fill="#18181b"/>
          <circle cx="77" cy="64" r="3.8" fill="#18181b"/>
          <path d="M51 76q13 10 26-1" fill="none" stroke="#18181b" stroke-width="2.6" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "maya-warm",
      label: "Maya",
      mood: "Grateful",
      category: "chill",
      moodTag: "🫶",
      statusHint: "Good vibes only",
      promptHint: "warm friendly portrait with soft emerald bokeh and gentle smile",
      url: charAvatar({
        bg1: "#064e3b",
        bg2: "#10b981",
        skin: "#fed7aa",
        hair: "#292524",
        moodFace: `
          <path d="M46 63q5-5 10 0M72 63q5-5 10 0" fill="none" stroke="#1c1917" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="45" cy="70" r="4.5" fill="#fb7185" opacity="0.55"/>
          <circle cx="83" cy="70" r="4.5" fill="#fb7185" opacity="0.55"/>
          <path d="M53 75q11 9 22 0" fill="none" stroke="#1c1917" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "zed-curious",
      label: "Zed",
      mood: "Curious",
      category: "focus",
      moodTag: "🔎",
      statusHint: "Exploring new ideas",
      promptHint: "curious character with round glasses and warm amber rim light",
      url: charAvatar({
        bg1: "#78350f",
        bg2: "#f59e0b",
        skin: "#fde68a",
        hair: "#451a03",
        accessory: `
          <circle cx="51" cy="63" r="9.5" fill="none" stroke="#fef3c7" stroke-width="2.2"/>
          <circle cx="77" cy="63" r="9.5" fill="none" stroke="#fef3c7" stroke-width="2.2"/>
          <line x1="60.5" y1="63" x2="67.5" y2="63" stroke="#fef3c7" stroke-width="2.2"/>
        `,
        moodFace: `
          <circle cx="51" cy="63" r="3.4" fill="#1c1917"/>
          <circle cx="77" cy="63" r="3.4" fill="#1c1917"/>
          <circle cx="69" cy="77" r="3.5" fill="none" stroke="#1c1917" stroke-width="2.3"/>
        `,
      }),
    },
    {
      id: "luma-zen",
      label: "Luma",
      mood: "Zen",
      category: "night",
      moodTag: "🪷",
      statusHint: "Quiet & recharging",
      promptHint: "minimalist serene character with soft violet aura and calm expression",
      url: charAvatar({
        bg1: "#2e1065",
        bg2: "#a78bfa",
        skin: "#f3e8ff",
        hair: "#1e1b4b",
        moodFace: `
          <path d="M46 64q5 2 10 0M72 64q5 2 10 0" fill="none" stroke="#1e1b4b" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M58 77q6 3 12 0" fill="none" stroke="#1e1b4b" stroke-width="2.2" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "ravi-vibing",
      label: "Ravi",
      mood: "Vibing",
      category: "chill",
      moodTag: "🎵",
      statusHint: "Just enjoying the beat",
      promptHint: "relaxed joyful character nodding to music with warm purple glow",
      url: charAvatar({
        bg1: "#3b0764",
        bg2: "#c084fc",
        skin: "#fed7aa",
        hair: "#1e1b4b",
        accessory: `
          <path d="M90 42l10-4v14" fill="none" stroke="#f5d0fe" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="87" cy="54" r="4" fill="#f5d0fe"/>
          <circle cx="97" cy="52" r="4" fill="#f5d0fe"/>
        `,
        moodFace: `
          <path d="M46 62q5-4 10 0M72 62q5-4 10 0" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M55 75q9 8 18 0" fill="none" stroke="#1e1b4b" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "tara-shy",
      label: "Tara",
      mood: "Shy",
      category: "chill",
      moodTag: "🫣",
      statusHint: "Keeping it lowkey",
      promptHint: "soft shy anime character with rosy blush and pastel pink tones",
      url: charAvatar({
        bg1: "#831843",
        bg2: "#f472b6",
        skin: "#ffe4e6",
        hair: "#4c0519",
        moodFace: `
          <circle cx="51" cy="64" r="3.6" fill="#4c0519"/>
          <circle cx="77" cy="64" r="3.6" fill="#4c0519"/>
          <circle cx="44" cy="70" r="5" fill="#fb7185" opacity="0.65"/>
          <circle cx="84" cy="70" r="5" fill="#fb7185" opacity="0.65"/>
          <path d="M58 77q6 3 12 0" fill="none" stroke="#4c0519" stroke-width="2.2" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "axel-gaming",
      label: "Axel",
      mood: "Gaming",
      category: "focus",
      moodTag: "🎮",
      statusHint: "In a match, brb",
      promptHint: "gamer character wearing glowing headset with emerald neon accents",
      url: charAvatar({
        bg1: "#022c22",
        bg2: "#10b981",
        skin: "#fde68a",
        hair: "#0f172a",
        accessory: `
          <path d="M31 64V52a33 33 0 0 1 66 0v12" fill="none" stroke="#6ee7b7" stroke-width="4.5" stroke-linecap="round"/>
          <rect x="24" y="56" width="11" height="20" rx="5" fill="#059669"/>
          <rect x="93" y="56" width="11" height="20" rx="5" fill="#059669"/>
          <path d="M31 74q12 8 24 6" fill="none" stroke="#6ee7b7" stroke-width="2.5" stroke-linecap="round"/>
        `,
        moodFace: `
          <circle cx="51" cy="63" r="3.8" fill="#022c22"/>
          <circle cx="77" cy="63" r="3.8" fill="#022c22"/>
          <path d="M54 75q10 7 20 0" fill="none" stroke="#022c22" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "mira-coffee",
      label: "Mira",
      mood: "Caffeinated",
      category: "energy",
      moodTag: "☕",
      statusHint: "Powered by espresso",
      promptHint: "wide-awake cheerful character with warm espresso amber lighting",
      url: charAvatar({
        bg1: "#451a03",
        bg2: "#d97706",
        skin: "#fed7aa",
        hair: "#292524",
        moodFace: `
          <circle cx="51" cy="62" r="5" fill="#fff"/>
          <circle cx="77" cy="62" r="5" fill="#fff"/>
          <circle cx="51" cy="62" r="2.8" fill="#1c1917"/>
          <circle cx="77" cy="62" r="2.8" fill="#1c1917"/>
          <path d="M52 75q12 9 24 0" fill="none" stroke="#1c1917" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "orion-thinking",
      label: "Orion",
      mood: "Thinking",
      category: "focus",
      moodTag: "🤔",
      statusHint: "Deep in thought",
      promptHint: "thoughtful minimalist portrait with cool slate-blue rim light",
      url: charAvatar({
        bg1: "#0f172a",
        bg2: "#3b82f6",
        skin: "#e2e8f0",
        hair: "#1e293b",
        accessory: `
          <circle cx="94" cy="34" r="3.5" fill="#93c5fd" opacity="0.8"/>
          <circle cx="101" cy="26" r="2.2" fill="#93c5fd" opacity="0.6"/>
        `,
        moodFace: `
          <path d="M44 55l12 2M72 57l12-4" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="51" cy="63" r="3.5" fill="#0f172a"/>
          <circle cx="77" cy="63" r="3.5" fill="#0f172a"/>
          <path d="M56 77h16" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "cleo-spicy",
      label: "Cleo",
      mood: "Unbothered",
      category: "chill",
      moodTag: "😌",
      statusHint: "Protecting my peace",
      promptHint: "confident serene character with cool teal tones and subtle smirk",
      url: charAvatar({
        bg1: "#134e4a",
        bg2: "#2dd4bf",
        skin: "#fde68a",
        hair: "#042f2e",
        moodFace: `
          <path d="M45 63h12M71 63h12" stroke="#042f2e" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M55 77q10 3 18-3" fill="none" stroke="#042f2e" stroke-width="2.4" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "finn-overwhelmed",
      label: "Finn",
      mood: "Busy",
      category: "focus",
      moodTag: "⏳",
      statusHint: "Swamped, reply soon",
      promptHint: "busy stressed cute character with sweat drop and warm coral backdrop",
      url: charAvatar({
        bg1: "#7c2d12",
        bg2: "#fb923c",
        skin: "#ffedd5",
        hair: "#431407",
        accessory: `
          <path d="M88 46c3 5 3 9 0 9s-3-4 0-9z" fill="#38bdf8"/>
        `,
        moodFace: `
          <path d="M45 58l10-3M83 58l-10-3" stroke="#431407" stroke-width="2.3" stroke-linecap="round"/>
          <circle cx="51" cy="64" r="3.4" fill="#431407"/>
          <circle cx="77" cy="64" r="3.4" fill="#431407"/>
          <path d="M55 78q9-4 18 0" fill="none" stroke="#431407" stroke-width="2.4" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "yumi-starry",
      label: "Yumi",
      mood: "Inspired",
      category: "night",
      moodTag: "✨",
      statusHint: "Full of ideas",
      promptHint: "inspired character with sparkling eyes and soft violet-gold bokeh",
      url: charAvatar({
        bg1: "#4c1d95",
        bg2: "#a78bfa",
        skin: "#fae8ff",
        hair: "#2e1065",
        moodFace: `
          <circle cx="51" cy="62" r="4.5" fill="#2e1065"/>
          <circle cx="77" cy="62" r="4.5" fill="#2e1065"/>
          <circle cx="52.5" cy="60.5" r="1.8" fill="#fef08a"/>
          <circle cx="78.5" cy="60.5" r="1.8" fill="#fef08a"/>
          <path d="M54 75q10 9 20 0" fill="none" stroke="#2e1065" stroke-width="2.5" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "rex-determined",
      label: "Rex",
      mood: "On It",
      category: "energy",
      moodTag: "🔥",
      statusHint: "Getting things done",
      promptHint: "determined character with bold brows and warm crimson glow",
      url: charAvatar({
        bg1: "#7f1d1d",
        bg2: "#ef4444",
        skin: "#fed7aa",
        hair: "#1c1917",
        moodFace: `
          <path d="M44 55l12 4M84 55l-12 4" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>
          <circle cx="51" cy="64" r="3.6" fill="#1c1917"/>
          <circle cx="77" cy="64" r="3.6" fill="#1c1917"/>
          <path d="M54 76h20" stroke="#1c1917" stroke-width="2.8" stroke-linecap="round"/>
        `,
      }),
    },
    {
      id: "sena-offline",
      label: "Sena",
      mood: "AFK",
      category: "night",
      moodTag: "🌿",
      statusHint: "Touching grass",
      promptHint: "calm outdoorsy character with leaf hairclip and soft sage green tones",
      url: charAvatar({
        bg1: "#14532d",
        bg2: "#4ade80",
        skin: "#fef3c7",
        hair: "#1a2e05",
        accessory: `
          <path d="M84 36c6-8 16-6 14 4-6 4-14 2-14-4z" fill="#86efac"/>
        `,
        moodFace: `
          <path d="M46 63q5 3 10 0M72 63q5 3 10 0" fill="none" stroke="#1a2e05" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M56 76q8 4 16 0" fill="none" stroke="#1a2e05" stroke-width="2.3" stroke-linecap="round"/>
        `,
      }),
    },
  ];
  
  export const AI_STYLES = [
    { id: "ghibli", label: "Studio Ghibli", desc: "Warm hand-painted anime portrait with soft sky glow", badge: "Popular" },
    { id: "ghibli-meadow", label: "Ghibli Breeze", desc: "Sunlit grass, drifting clouds, and hand-painted cel shading", badge: "Anime" },
    { id: "retro-anime", label: "90s OVA", desc: "VHS grain, crisp ink lines, and deep indigo shadows", badge: "Retro" },
    { id: "cyber-glass", label: "Cyber Glass", desc: "Translucent neon rim-lit character render", badge: "3D" },
    { id: "clay-3d", label: "Claymation", desc: "Tactile matte studio lighting with rounded proportions", badge: "Tactile" },
    { id: "watercolor", label: "Watercolor", desc: "Pastel ink wash with organic paper texture", badge: "Art" },
    { id: "ink-noir", label: "Sumi Ink", desc: "High-contrast monochrome brush strokes with an accent highlight", badge: "Ink" },
  ];
  
  export const resolveUserAvatar = (user, fallbackIcon) => {
    if (!user) return fallbackIcon;
    if (user.avatarType === "preset" && user.avatarId) {
      const match = PRESET_AVATARS.find((a) => a.id === user.avatarId);
      if (match) return match.url;
    }
    return user.profilePic || fallbackIcon;
  };