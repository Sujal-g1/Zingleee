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
  
  export const PRESET_AVATARS = [
    {
      id: "milo-hyped",
      label: "Milo",
      mood: "Hyped",
      moodTag: "⚡",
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
      moodTag: "🎧",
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
      moodTag: "🕶️",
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
      moodTag: "🍵",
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
      moodTag: "☀️",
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
      moodTag: "🌙",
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
  ];
  
  export const AI_STYLES = [
    { id: "ghibli", label: "Studio Ghibli", desc: "Warm hand-painted anime portrait with soft sky glow", badge: "Popular" },
    { id: "cyber-glass", label: "Cyber Glass", desc: "Translucent neon rim-lit character render", badge: "3D" },
    { id: "watercolor", label: "Watercolor", desc: "Pastel ink wash with organic paper texture", badge: "Art" },
  ];
  
  export const resolveUserAvatar = (user, fallbackIcon) => {
    if (!user) return fallbackIcon;
    if (user.avatarType === "preset" && user.avatarId) {
      const match = PRESET_AVATARS.find((a) => a.id === user.avatarId);
      if (match) return match.url;
    }
    return user.profilePic || fallbackIcon;
  };