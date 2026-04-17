// Pokemon VN GO - SVG Vector Monster Sprites
// Each monster has a unique hand-crafted SVG illustration

const SPRITE_DEFS = {
  // ===== FIRE TYPE =====
  'Thunder Dragon': (s, shiny) => {
    const c1 = shiny ? '#ffd700' : '#e94560';
    const c2 = shiny ? '#ffaa00' : '#ff6b6b';
    return `<circle cx="${s/2}" cy="${s/2}" r="${s*0.38}" fill="url(#g)"/>
      <defs><radialGradient id="g"><stop offset="0%" stop-color="${c2}"/><stop offset="100%" stop-color="${c1}"/></radialGradient></defs>
      <ellipse cx="${s*0.35}" cy="${s*0.35}" rx="${s*0.06}" ry="${s*0.08}" fill="#fff"/>
      <ellipse cx="${s*0.65}" cy="${s*0.35}" rx="${s*0.06}" ry="${s*0.08}" fill="#fff"/>
      <circle cx="${s*0.35}" cy="${s*0.36}" r="${s*0.03}" fill="#111"/>
      <circle cx="${s*0.65}" cy="${s*0.36}" r="${s*0.03}" fill="#111"/>
      <path d="M${s*0.3} ${s*0.15} L${s*0.25} ${s*0.02} L${s*0.35} ${s*0.12}" fill="${c1}" stroke="${c2}" stroke-width="1"/>
      <path d="M${s*0.7} ${s*0.15} L${s*0.75} ${s*0.02} L${s*0.65} ${s*0.12}" fill="${c1}" stroke="${c2}" stroke-width="1"/>
      <path d="M${s*0.38} ${s*0.55} Q${s*0.5} ${s*0.62} ${s*0.62} ${s*0.55}" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M${s*0.2} ${s*0.5} L${s*0.05} ${s*0.35}" stroke="${c2}" stroke-width="2" stroke-linecap="round"/>
      <path d="M${s*0.8} ${s*0.5} L${s*0.95} ${s*0.35}" stroke="${c2}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="${s*0.5}" cy="${s*0.72}" rx="${s*0.12}" ry="${s*0.06}" fill="${c2}" opacity="0.5"/>`;
  },
  'Cloud Phoenix': (s, shiny) => {
    const c1 = shiny ? '#ff6bff' : '#ff4500';
    const c2 = shiny ? '#ffaaff' : '#ffd700';
    return `<ellipse cx="${s/2}" cy="${s*0.5}" rx="${s*0.3}" ry="${s*0.25}" fill="${c1}"/>
      <ellipse cx="${s/2}" cy="${s*0.45}" rx="${s*0.22}" ry="${s*0.18}" fill="${c2}"/>
      <circle cx="${s*0.4}" cy="${s*0.4}" r="${s*0.04}" fill="#111"/>
      <circle cx="${s*0.6}" cy="${s*0.4}" r="${s*0.04}" fill="#111"/>
      <path d="M${s*0.5} ${s*0.48} L${s*0.48} ${s*0.52} L${s*0.52} ${s*0.52}Z" fill="${c1}"/>
      <path d="M${s*0.2} ${s*0.4} Q${s*0.05} ${s*0.2} ${s*0.15} ${s*0.15}" stroke="${c1}" fill="none" stroke-width="3" stroke-linecap="round"/>
      <path d="M${s*0.8} ${s*0.4} Q${s*0.95} ${s*0.2} ${s*0.85} ${s*0.15}" stroke="${c1}" fill="none" stroke-width="3" stroke-linecap="round"/>
      <path d="M${s*0.4} ${s*0.7} Q${s*0.5} ${s*0.85} ${s*0.6} ${s*0.7}" stroke="${c2}" fill="none" stroke-width="2"/>
      <circle cx="${s*0.42}" cy="${s*0.4}" r="${s*0.015}" fill="#fff"/>
      <circle cx="${s*0.62}" cy="${s*0.4}" r="${s*0.015}" fill="#fff"/>`;
  },
  'Phoenix Flower': (s, shiny) => {
    const c = shiny ? '#ff69b4' : '#e94560';
    return `${[0,60,120,180,240,300].map(a => `<ellipse cx="${s/2}" cy="${s*0.25}" rx="${s*0.08}" ry="${s*0.15}" fill="${c}" opacity="0.8" transform="rotate(${a} ${s/2} ${s/2})"/>`).join('')}
      <circle cx="${s/2}" cy="${s/2}" r="${s*0.15}" fill="#ffd93d"/>
      <circle cx="${s*0.45}" cy="${s*0.47}" r="${s*0.025}" fill="#333"/>
      <circle cx="${s*0.55}" cy="${s*0.47}" r="${s*0.025}" fill="#333"/>
      <path d="M${s*0.47} ${s*0.54} Q${s*0.5} ${s*0.57} ${s*0.53} ${s*0.54}" fill="none" stroke="#333" stroke-width="1"/>`;
  },

  // ===== WATER TYPE =====
  'Sword Turtle': (s, shiny) => {
    const c1 = shiny ? '#00ff88' : '#4299e1';
    const c2 = shiny ? '#88ffcc' : '#2b6cb0';
    return `<ellipse cx="${s/2}" cy="${s*0.55}" rx="${s*0.35}" ry="${s*0.28}" fill="${c2}"/>
      <ellipse cx="${s/2}" cy="${s*0.52}" rx="${s*0.3}" ry="${s*0.22}" fill="${c1}"/>
      <circle cx="${s/2}" cy="${s*0.38}" r="${s*0.18}" fill="#68d391"/>
      <circle cx="${s*0.42}" cy="${s*0.35}" r="${s*0.04}" fill="#fff"/>
      <circle cx="${s*0.58}" cy="${s*0.35}" r="${s*0.04}" fill="#fff"/>
      <circle cx="${s*0.42}" cy="${s*0.36}" r="${s*0.02}" fill="#111"/>
      <circle cx="${s*0.58}" cy="${s*0.36}" r="${s*0.02}" fill="#111"/>
      <path d="M${s*0.5} ${s*0.15} L${s*0.47} ${s*0.02} L${s*0.53} ${s*0.02}Z" fill="#a0aec0" stroke="#718096" stroke-width="1"/>
      <path d="M${s*0.45} ${s*0.44} Q${s*0.5} ${s*0.47} ${s*0.55} ${s*0.44}" fill="none" stroke="#2d3748" stroke-width="1"/>`;
  },
  'Lotus Frog': (s, shiny) => {
    const c = shiny ? '#00ffaa' : '#48bb78';
    return `<ellipse cx="${s/2}" cy="${s*0.55}" rx="${s*0.32}" ry="${s*0.22}" fill="${c}"/>
      <circle cx="${s/2}" cy="${s*0.4}" r="${s*0.2}" fill="${c}"/>
      <circle cx="${s*0.38}" cy="${s*0.32}" r="${s*0.08}" fill="#fff"/>
      <circle cx="${s*0.62}" cy="${s*0.32}" r="${s*0.08}" fill="#fff"/>
      <circle cx="${s*0.38}" cy="${s*0.33}" r="${s*0.04}" fill="#111"/>
      <circle cx="${s*0.62}" cy="${s*0.33}" r="${s*0.04}" fill="#111"/>
      <path d="M${s*0.4} ${s*0.5} Q${s*0.5} ${s*0.55} ${s*0.6} ${s*0.5}" fill="none" stroke="#276749" stroke-width="1.5"/>
      <ellipse cx="${s*0.35}" cy="${s*0.48}" rx="${s*0.04}" ry="${s*0.02}" fill="#fc8181"/>
      <ellipse cx="${s*0.65}" cy="${s*0.48}" rx="${s*0.04}" ry="${s*0.02}" fill="#fc8181"/>
      <ellipse cx="${s*0.5}" cy="${s*0.18}" rx="${s*0.12}" ry="${s*0.06}" fill="#fbb6ce" opacity="0.7"/>`;
  },
  'Carp King': (s, shiny) => {
    const c = shiny ? '#ff6bff' : '#e94560';
    return `<ellipse cx="${s/2}" cy="${s/2}" rx="${s*0.2}" ry="${s*0.32}" fill="${c}"/>
      <ellipse cx="${s/2}" cy="${s/2}" rx="${s*0.16}" ry="${s*0.28}" fill="#fc8181"/>
      <circle cx="${s*0.44}" cy="${s*0.38}" r="${s*0.04}" fill="#fff"/>
      <circle cx="${s*0.56}" cy="${s*0.38}" r="${s*0.04}" fill="#fff"/>
      <circle cx="${s*0.44}" cy="${s*0.39}" r="${s*0.02}" fill="#111"/>
      <circle cx="${s*0.56}" cy="${s*0.39}" r="${s*0.02}" fill="#111"/>
      <path d="M${s*0.42} ${s*0.5} Q${s*0.5} ${s*0.53} ${s*0.58} ${s*0.5}" fill="none" stroke="#c53030" stroke-width="1"/>
      <path d="M${s*0.5} ${s*0.18} L${s*0.42} ${s*0.08} L${s*0.5} ${s*0.12} L${s*0.58} ${s*0.08}Z" fill="#ffd93d"/>
      <ellipse cx="${s*0.5}" cy="${s*0.78}" rx="${s*0.12}" ry="${s*0.05}" fill="${c}" transform="rotate(0 ${s/2} ${s*0.78})"/>`;
  },

  // ===== EARTH TYPE =====
  'Golden Buffalo': (s, shiny) => {
    const c = shiny ? '#ff9900' : '#d69e2e';
    return `<ellipse cx="${s/2}" cy="${s*0.55}" rx="${s*0.33}" ry="${s*0.25}" fill="${c}"/>
      <circle cx="${s/2}" cy="${s*0.38}" r="${s*0.22}" fill="${c}"/>
      <path d="M${s*0.22} ${s*0.3} Q${s*0.15} ${s*0.12} ${s*0.2} ${s*0.08}" stroke="#8b6914" fill="none" stroke-width="3" stroke-linecap="round"/>
      <path d="M${s*0.78} ${s*0.3} Q${s*0.85} ${s*0.12} ${s*0.8} ${s*0.08}" stroke="#8b6914" fill="none" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${s*0.38}" cy="${s*0.38}" r="${s*0.04}" fill="#111"/>
      <circle cx="${s*0.62}" cy="${s*0.38}" r="${s*0.04}" fill="#111"/>
      <circle cx="${s*0.38}" cy="${s*0.37}" r="${s*0.015}" fill="#fff"/>
      <circle cx="${s*0.62}" cy="${s*0.37}" r="${s*0.015}" fill="#fff"/>
      <ellipse cx="${s*0.5}" cy="${s*0.52}" rx="${s*0.1}" ry="${s*0.06}" fill="#8b6914"/>
      <circle cx="${s*0.46}" cy="${s*0.51}" r="${s*0.015}" fill="#333"/>
      <circle cx="${s*0.54}" cy="${s*0.51}" r="${s*0.015}" fill="#333"/>`;
  },
  'Market Cat': (s, shiny) => {
    const c = shiny ? '#ffaa55' : '#ecc94b';
    return `<ellipse cx="${s/2}" cy="${s*0.58}" rx="${s*0.3}" ry="${s*0.24}" fill="${c}"/>
      <circle cx="${s/2}" cy="${s*0.38}" r="${s*0.22}" fill="${c}"/>
      <polygon points="${s*0.28},${s*0.22} ${s*0.22},${s*0.05} ${s*0.38},${s*0.18}" fill="${c}" stroke="#d69e2e" stroke-width="1"/>
      <polygon points="${s*0.72},${s*0.22} ${s*0.78},${s*0.05} ${s*0.62},${s*0.18}" fill="${c}" stroke="#d69e2e" stroke-width="1"/>
      <ellipse cx="${s*0.38}" cy="${s*0.36}" rx="${s*0.05}" ry="${s*0.06}" fill="#fff"/>
      <ellipse cx="${s*0.62}" cy="${s*0.36}" rx="${s*0.05}" ry="${s*0.06}" fill="#fff"/>
      <ellipse cx="${s*0.38}" cy="${s*0.37}" rx="${s*0.025}" ry="${s*0.04}" fill="#111"/>
      <ellipse cx="${s*0.62}" cy="${s*0.37}" rx="${s*0.025}" ry="${s*0.04}" fill="#111"/>
      <ellipse cx="${s*0.5}" cy="${s*0.46}" rx="${s*0.04}" ry="${s*0.025}" fill="#fbb6ce"/>
      <path d="M${s*0.46} ${s*0.48} Q${s*0.5} ${s*0.52} ${s*0.54} ${s*0.48}" fill="none" stroke="#333" stroke-width="0.8"/>
      <line x1="${s*0.2}" y1="${s*0.42}" x2="${s*0.35}" y2="${s*0.44}" stroke="#d69e2e" stroke-width="0.8"/>
      <line x1="${s*0.2}" y1="${s*0.46}" x2="${s*0.35}" y2="${s*0.46}" stroke="#d69e2e" stroke-width="0.8"/>
      <line x1="${s*0.65}" y1="${s*0.44}" x2="${s*0.8}" y2="${s*0.42}" stroke="#d69e2e" stroke-width="0.8"/>
      <line x1="${s*0.65}" y1="${s*0.46}" x2="${s*0.8}" y2="${s*0.46}" stroke="#d69e2e" stroke-width="0.8"/>`;
  },
  'Coconut Monkey': (s, shiny) => {
    const c = shiny ? '#ff8844' : '#a0522d';
    return `<circle cx="${s/2}" cy="${s*0.4}" r="${s*0.24}" fill="${c}"/>
      <circle cx="${s/2}" cy="${s*0.42}" r="${s*0.18}" fill="#deb887"/>
      <circle cx="${s*0.4}" cy="${s*0.38}" r="${s*0.04}" fill="#fff"/>
      <circle cx="${s*0.6}" cy="${s*0.38}" r="${s*0.04}" fill="#fff"/>
      <circle cx="${s*0.4}" cy="${s*0.39}" r="${s*0.02}" fill="#111"/>
      <circle cx="${s*0.6}" cy="${s*0.39}" r="${s*0.02}" fill="#111"/>
      <ellipse cx="${s*0.5}" cy="${s*0.48}" rx="${s*0.06}" ry="${s*0.04}" fill="${c}"/>
      <circle cx="${s*0.27}" cy="${s*0.38}" r="${s*0.06}" fill="${c}"/>
      <circle cx="${s*0.73}" cy="${s*0.38}" r="${s*0.06}" fill="${c}"/>
      <circle cx="${s*0.27}" cy="${s*0.38}" r="${s*0.04}" fill="#deb887"/>
      <circle cx="${s*0.73}" cy="${s*0.38}" r="${s*0.04}" fill="#deb887"/>
      <ellipse cx="${s/2}" cy="${s*0.65}" rx="${s*0.2}" ry="${s*0.15}" fill="${c}"/>`;
  },

  // ===== WIND TYPE =====
  'Rice Sparrow': (s, shiny) => {
    const c = shiny ? '#00ddff' : '#68d391';
    return `<ellipse cx="${s/2}" cy="${s*0.5}" rx="${s*0.22}" ry="${s*0.2}" fill="${c}"/>
      <circle cx="${s/2}" cy="${s*0.38}" r="${s*0.15}" fill="${c}"/>
      <circle cx="${s*0.42}" cy="${s*0.35}" r="${s*0.03}" fill="#111"/>
      <circle cx="${s*0.58}" cy="${s*0.35}" r="${s*0.03}" fill="#111"/>
      <polygon points="${s*0.5},${s*0.42} ${s*0.47},${s*0.45} ${s*0.53},${s*0.45}" fill="#f6ad55"/>
      <path d="M${s*0.28} ${s*0.48} Q${s*0.1} ${s*0.35} ${s*0.15} ${s*0.55}" fill="${c}" stroke="#276749" stroke-width="1"/>
      <path d="M${s*0.72} ${s*0.48} Q${s*0.9} ${s*0.35} ${s*0.85} ${s*0.55}" fill="${c}" stroke="#276749" stroke-width="1"/>
      <ellipse cx="${s/2}" cy="${s*0.68}" rx="${s*0.06}" ry="${s*0.04}" fill="#f6ad55"/>`;
  },
  'Mountain Fox': (s, shiny) => {
    const c = shiny ? '#ff55ff' : '#b794f4';
    return `<ellipse cx="${s/2}" cy="${s*0.55}" rx="${s*0.28}" ry="${s*0.22}" fill="${c}"/>
      <circle cx="${s/2}" cy="${s*0.38}" r="${s*0.2}" fill="${c}"/>
      <polygon points="${s*0.3},${s*0.25} ${s*0.22},${s*0.02} ${s*0.38},${s*0.2}" fill="${c}"/>
      <polygon points="${s*0.7},${s*0.25} ${s*0.78},${s*0.02} ${s*0.62},${s*0.2}" fill="${c}"/>
      <polygon points="${s*0.3},${s*0.25} ${s*0.26},${s*0.08} ${s*0.35},${s*0.2}" fill="#fbb6ce"/>
      <polygon points="${s*0.7},${s*0.25} ${s*0.74},${s*0.08} ${s*0.65},${s*0.2}" fill="#fbb6ce"/>
      <ellipse cx="${s*0.5}" cy="${s*0.45}" rx="${s*0.12}" ry="${s*0.1}" fill="#e9d8fd"/>
      <ellipse cx="${s*0.4}" cy="${s*0.36}" rx="${s*0.04}" ry="${s*0.05}" fill="#ffd93d"/>
      <ellipse cx="${s*0.6}" cy="${s*0.36}" rx="${s*0.04}" ry="${s*0.05}" fill="#ffd93d"/>
      <ellipse cx="${s*0.4}" cy="${s*0.37}" rx="${s*0.015}" ry="${s*0.03}" fill="#111"/>
      <ellipse cx="${s*0.6}" cy="${s*0.37}" rx="${s*0.015}" ry="${s*0.03}" fill="#111"/>
      <polygon points="${s*0.5},${s*0.44} ${s*0.48},${s*0.46} ${s*0.52},${s*0.46}" fill="#333"/>`;
  },

  // ===== SPIRIT TYPE =====
  'Lantern Ghost': (s, shiny) => {
    const c = shiny ? '#00ffcc' : '#b794f4';
    return `<ellipse cx="${s/2}" cy="${s*0.5}" rx="${s*0.28}" ry="${s*0.3}" fill="${c}" opacity="0.8"/>
      <ellipse cx="${s/2}" cy="${s*0.48}" rx="${s*0.24}" ry="${s*0.26}" fill="#e9d8fd" opacity="0.5"/>
      <circle cx="${s*0.38}" cy="${s*0.4}" r="${s*0.06}" fill="#fff"/>
      <circle cx="${s*0.62}" cy="${s*0.4}" r="${s*0.06}" fill="#fff"/>
      <circle cx="${s*0.38}" cy="${s*0.41}" r="${s*0.03}" fill="#4a1a8a"/>
      <circle cx="${s*0.62}" cy="${s*0.41}" r="${s*0.03}" fill="#4a1a8a"/>
      <path d="M${s*0.42} ${s*0.55} Q${s*0.5} ${s*0.6} ${s*0.58} ${s*0.55}" fill="none" stroke="#4a1a8a" stroke-width="1.5"/>
      <circle cx="${s/2}" cy="${s*0.22}" r="${s*0.08}" fill="#ffd93d" opacity="0.8"/>
      <circle cx="${s/2}" cy="${s*0.22}" r="${s*0.04}" fill="#fff"/>
      <path d="M${s*0.3} ${s*0.72} Q${s*0.35} ${s*0.82} ${s*0.4} ${s*0.72}" fill="${c}" opacity="0.5"/>
      <path d="M${s*0.5} ${s*0.74} Q${s*0.55} ${s*0.84} ${s*0.6} ${s*0.74}" fill="${c}" opacity="0.5"/>`;
  },
  'Ancestor Spirit': (s, shiny) => {
    const c = shiny ? '#ffdd00' : '#9f7aea';
    return `<ellipse cx="${s/2}" cy="${s*0.5}" rx="${s*0.25}" ry="${s*0.3}" fill="${c}" opacity="0.6"/>
      <circle cx="${s/2}" cy="${s*0.38}" r="${s*0.18}" fill="${c}" opacity="0.8"/>
      <circle cx="${s*0.42}" cy="${s*0.35}" r="${s*0.03}" fill="#fff"/>
      <circle cx="${s*0.58}" cy="${s*0.35}" r="${s*0.03}" fill="#fff"/>
      <path d="M${s*0.44} ${s*0.46} Q${s*0.5} ${s*0.49} ${s*0.56} ${s*0.46}" fill="none" stroke="#fff" stroke-width="1"/>
      <circle cx="${s/2}" cy="${s*0.2}" r="${s*0.1}" fill="#ffd93d" opacity="0.4"/>
      <path d="M${s*0.35} ${s*0.7} L${s*0.3} ${s*0.85}" stroke="${c}" stroke-width="1.5" opacity="0.4"/>
      <path d="M${s*0.65} ${s*0.7} L${s*0.7} ${s*0.85}" stroke="${c}" stroke-width="1.5" opacity="0.4"/>`;
  },
};

// Fallback: generate a cute round monster from name hash
function generateFallbackSprite(name, type, s, shiny) {
  const COLORS = {
    fire: { body: '#e94560', light: '#ff8a80', eye: '#111' },
    water: { body: '#4299e1', light: '#90cdf4', eye: '#111' },
    earth: { body: '#d69e2e', light: '#fbd38d', eye: '#111' },
    wind: { body: '#48bb78', light: '#9ae6b4', eye: '#111' },
    spirit: { body: '#9f7aea', light: '#d6bcfa', eye: '#fff' },
  };
  const c = COLORS[type] || COLORS.earth;
  const body = shiny ? shiftHue(c.body) : c.body;
  const light = shiny ? shiftHue(c.light) : c.light;
  const hash = hashStr(name);

  // Variations based on hash
  const hasHorns = hash % 3 === 0;
  const hasTail = hash % 4 !== 0;
  const hasWings = type === 'wind' || type === 'fire';
  const mouthType = hash % 3; // 0=smile, 1=open, 2=cat

  let svg = `<ellipse cx="${s/2}" cy="${s*0.55}" rx="${s*0.28}" ry="${s*0.24}" fill="${body}"/>`;
  svg += `<circle cx="${s/2}" cy="${s*0.4}" r="${s*0.22}" fill="${body}"/>`;
  svg += `<circle cx="${s/2}" cy="${s*0.42}" r="${s*0.16}" fill="${light}" opacity="0.3"/>`;

  // Eyes
  const eyeSize = s * 0.05;
  svg += `<circle cx="${s*0.38}" cy="${s*0.38}" r="${eyeSize}" fill="#fff"/>`;
  svg += `<circle cx="${s*0.62}" cy="${s*0.38}" r="${eyeSize}" fill="#fff"/>`;
  svg += `<circle cx="${s*0.39}" cy="${s*0.39}" r="${eyeSize*0.5}" fill="${c.eye}"/>`;
  svg += `<circle cx="${s*0.63}" cy="${s*0.39}" r="${eyeSize*0.5}" fill="${c.eye}"/>`;
  svg += `<circle cx="${s*0.395}" cy="${s*0.385}" r="${eyeSize*0.2}" fill="#fff"/>`;
  svg += `<circle cx="${s*0.635}" cy="${s*0.385}" r="${eyeSize*0.2}" fill="#fff"/>`;

  // Mouth
  if (mouthType === 0) svg += `<path d="M${s*0.44} ${s*0.5} Q${s*0.5} ${s*0.55} ${s*0.56} ${s*0.5}" fill="none" stroke="#333" stroke-width="1.2" stroke-linecap="round"/>`;
  else if (mouthType === 1) svg += `<ellipse cx="${s*0.5}" cy="${s*0.51}" rx="${s*0.04}" ry="${s*0.03}" fill="#333"/>`;
  else svg += `<path d="M${s*0.45} ${s*0.5} L${s*0.5} ${s*0.53} L${s*0.55} ${s*0.5}" fill="none" stroke="#333" stroke-width="1"/>`;

  // Horns
  if (hasHorns) {
    svg += `<path d="M${s*0.32} ${s*0.22} L${s*0.28} ${s*0.06}" stroke="${body}" stroke-width="3" stroke-linecap="round"/>`;
    svg += `<path d="M${s*0.68} ${s*0.22} L${s*0.72} ${s*0.06}" stroke="${body}" stroke-width="3" stroke-linecap="round"/>`;
  }

  // Ears (if no horns)
  if (!hasHorns) {
    svg += `<polygon points="${s*0.28},${s*0.25} ${s*0.24},${s*0.1} ${s*0.36},${s*0.2}" fill="${body}"/>`;
    svg += `<polygon points="${s*0.72},${s*0.25} ${s*0.76},${s*0.1} ${s*0.64},${s*0.2}" fill="${body}"/>`;
  }

  // Wings
  if (hasWings) {
    svg += `<path d="M${s*0.2} ${s*0.45} Q${s*0.05} ${s*0.3} ${s*0.1} ${s*0.5}" fill="${body}" opacity="0.6"/>`;
    svg += `<path d="M${s*0.8} ${s*0.45} Q${s*0.95} ${s*0.3} ${s*0.9} ${s*0.5}" fill="${body}" opacity="0.6"/>`;
  }

  // Tail
  if (hasTail) {
    svg += `<path d="M${s*0.75} ${s*0.65} Q${s*0.9} ${s*0.6} ${s*0.88} ${s*0.72}" stroke="${body}" fill="none" stroke-width="2.5" stroke-linecap="round"/>`;
  }

  // Cheeks
  svg += `<circle cx="${s*0.3}" cy="${s*0.47}" r="${s*0.03}" fill="#fbb6ce" opacity="0.5"/>`;
  svg += `<circle cx="${s*0.7}" cy="${s*0.47}" r="${s*0.03}" fill="#fbb6ce" opacity="0.5"/>`;

  // Feet
  svg += `<ellipse cx="${s*0.38}" cy="${s*0.76}" rx="${s*0.06}" ry="${s*0.03}" fill="${body}"/>`;
  svg += `<ellipse cx="${s*0.62}" cy="${s*0.76}" rx="${s*0.06}" ry="${s*0.03}" fill="${body}"/>`;

  return svg;
}

function hashStr(s) { let h=0; for(let i=0;i<s.length;i++) h=((h<<5)-h)+s.charCodeAt(i)|0; return Math.abs(h); }

function shiftHue(hex) {
  let r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  [r,g,b] = [Math.min(255,(g+r)/2|0), Math.min(255,(b+g)/2|0), Math.min(255,(r+b)/2|0)];
  return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
}

function createSpriteSVG(name, type, size = 64, isShiny = false) {
  const fn = SPRITE_DEFS[name];
  const inner = fn ? fn(size, isShiny) : generateFallbackSprite(name, type, size, isShiny);
  const glow = isShiny ? `<filter id="sh"><feGaussianBlur stdDeviation="2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : '';
  const ga = isShiny ? ' filter="url(#sh)"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${glow}<g${ga}>${inner}</g></svg>`;
}

function getSpriteSrc(name, type, size=64, isShiny=false) {
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(createSpriteSVG(name, type, size, isShiny))));
}

function getSpriteHTML(name, type, size=64, isShiny=false) {
  return `<img src="${getSpriteSrc(name,type,size,isShiny)}" alt="${name}" width="${size}" height="${size}" />`;
}

function getMarkerSprite(name, type, isShiny=false) { return getSpriteHTML(name, type, 32, isShiny); }
function getEncounterSprite(name, type, isShiny=false) { return getSpriteHTML(name, type, 96, isShiny); }
