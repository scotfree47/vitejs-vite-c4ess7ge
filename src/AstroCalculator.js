// Simplified astronomical calculations (no external dependencies)

// Cardinal ingress dates for 2025 (UTC) - Aries = year start
const INGRESS_2025 = {
  aries: new Date(‘2025-03-20T09:01:00Z’),
  cancer: new Date(‘2025-06-21T02:42:00Z’),
  libra: new Date(‘2025-09-22T18:19:00Z’),
  capricorn: new Date(‘2024-12-21T09:21:00Z’) // Previous year’s Cap ingress
  };
  
  const INGRESS_2026 = {
  capricorn: new Date(‘2025-12-21T15:03:00Z’),
  aries: new Date(‘2026-03-20T14:46:00Z’)
  };
  
  // Get current ingress period (Aries = year start, no DST)
  export const getCurrentIngress = () => {
  const now = new Date();
  
  // Check 2025 ingresses
  if (now >= INGRESS_2025.aries && now < INGRESS_2025.cancer) {
  return { name: ‘Aries’, symbol: ‘♈’, start: INGRESS_2025.aries };
  }
  if (now >= INGRESS_2025.cancer && now < INGRESS_2025.libra) {
  return { name: ‘Cancer’, symbol: ‘♋’, start: INGRESS_2025.cancer };
  }
  if (now >= INGRESS_2025.libra && now < INGRESS_2026.capricorn) {
  return { name: ‘Libra’, symbol: ‘♎’, start: INGRESS_2025.libra };
  }
  if (now >= INGRESS_2026.capricorn && now < INGRESS_2026.aries) {
  return { name: ‘Capricorn’, symbol: ‘♑’, start: INGRESS_2026.capricorn };
  }
  
  // Fallback for dates before Aries 2025
  if (now >= INGRESS_2025.capricorn && now < INGRESS_2025.aries) {
  return { name: ‘Capricorn’, symbol: ‘♑’, start: INGRESS_2025.capricorn };
  }
  
  return { name: ‘Aries’, symbol: ‘♈’, start: INGRESS_2025.aries };
  };
  
  // Simplified lunar phase calculation
  export const getLunarPhase = (date = new Date()) => {
  // Known new moon: Jan 29, 2025
  const knownNewMoon = new Date(‘2025-01-29T12:36:00Z’);
  const lunarCycle = 29.53059; // days
  
  const daysSinceNew = (date - knownNewMoon) / (1000 * 60 * 60 * 24);
  const phase = (daysSinceNew % lunarCycle) / lunarCycle;
  
  // Determine phase type
  if (phase < 0.05 || phase > 0.95) {
  return { type: ‘new’, weight: 40, name: ‘New Moon’, phase };
  }
  if (phase >= 0.45 && phase <= 0.55) {
  return { type: ‘full’, weight: 30, name: ‘Full Moon’, phase };
  }
  if (phase >= 0.20 && phase <= 0.30) {
  return { type: ‘quarter’, weight: 15, name: ‘First Quarter’, phase };
  }
  if (phase >= 0.70 && phase <= 0.80) {
  return { type: ‘quarter’, weight: 15, name: ‘Last Quarter’, phase };
  }
  
  const phaseName = phase < 0.5 ? ‘Waxing’ : ‘Waning’;
  return { type: ‘other’, weight: 5, name: phaseName, phase };
  };
  
  // Get next lunar event
  export const getNextLunarEvent = (date = new Date()) => {
  const currentPhase = getLunarPhase(date);
  const phase = currentPhase.phase;
  
  let daysToNext = 0;
  let nextPhase = ‘’;
  
  if (phase < 0.25) {
  daysToNext = (0.25 - phase) * 29.53;
  nextPhase = ‘First Quarter’;
  } else if (phase < 0.5) {
  daysToNext = (0.5 - phase) * 29.53;
  nextPhase = ‘Full Moon’;
  } else if (phase < 0.75) {
  daysToNext = (0.75 - phase) * 29.53;
  nextPhase = ‘Last Quarter’;
  } else {
  daysToNext = (1 - phase) * 29.53;
  nextPhase = ‘New Moon’;
  }
  
  return {
  nextPhase,
  daysUntil: Math.round(daysToNext),
  currentPhase: currentPhase.name
  };
  };
  
  // Simplified planetary positions (mock data - would need ephemeris for accuracy)
  export const getPlanetaryPositions = (date = new Date()) => {
  // These are approximations - real calculations require ephemeris data
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  
  return {
  sun: (dayOfYear * 0.986) % 360, // ~1 degree per day
  moon: (dayOfYear * 13.176) % 360, // ~13 degrees per day
  saturn: (dayOfYear * 0.033 + 320) % 360, // Slow mover
  jupiter: (dayOfYear * 0.083 + 45) % 360,
  mars: (dayOfYear * 0.524 + 180) % 360,
  uranus: (dayOfYear * 0.012 + 50) % 360,
  neptune: (dayOfYear * 0.006 + 350) % 360,
  pluto: (dayOfYear * 0.004 + 290) % 360
  };
  };
  
  // Check if degree is near cardinal point (0, 90, 180, 270)
  const isNearCardinal = (degree, orb = 10) => {
  const cardinals = [0, 90, 180, 270];
  for (const cardinal of cardinals) {
  const distance = Math.min(
  Math.abs(degree - cardinal),
  Math.abs(degree - (cardinal + 360)),
  Math.abs((degree + 360) - cardinal)
  );
  if (distance <= orb) {
  return { isNear: true, cardinalDegree: cardinal, distance };
  }
  }
  return { isNear: false };
  };
  
  // Check if degree is near secondary aspect (60, 120)
  const isNearSecondary = (degree, orb = 10) => {
  const secondaries = [60, 120, 240, 300];
  for (const secondary of secondaries) {
  const distance = Math.min(
  Math.abs(degree - secondary),
  Math.abs(degree - (secondary + 360)),
  Math.abs((degree + 360) - secondary)
  );
  if (distance <= orb) {
  return { isNear: true, secondaryDegree: secondary, distance };
  }
  }
  return { isNear: false };
  };
  
  // Calculate planetary aspects
  export const calculatePlanetaryAspects = (date = new Date()) => {
  const positions = getPlanetaryPositions(date);
  const aspects = { tier1: [], tier2: [], tier3: [] };
  
  // Tier 1: Sun, Moon, Saturn
  [‘sun’, ‘moon’, ‘saturn’].forEach(planet => {
  const degree = positions[planet];
  const cardinal = isNearCardinal(degree);
  const secondary = isNearSecondary(degree);
  
  ```
  if (cardinal.isNear) {
    aspects.tier1.push({
      planet,
      degree,
      aspect: cardinal.cardinalDegree,
      orb: cardinal.distance,
      score: 20 * (1 - cardinal.distance / 10),
      type: 'cardinal'
    });
  } else if (secondary.isNear) {
    aspects.tier1.push({
      planet,
      degree,
      aspect: secondary.secondaryDegree,
      orb: secondary.distance,
      score: 10 * (1 - secondary.distance / 10),
      type: 'secondary'
    });
  }
  ```
  
  });
  
  // Tier 2: Jupiter, Mars
  [‘jupiter’, ‘mars’].forEach(planet => {
  const degree = positions[planet];
  const cardinal = isNearCardinal(degree);
  
  ```
  if (cardinal.isNear) {
    aspects.tier2.push({
      planet,
      degree,
      aspect: cardinal.cardinalDegree,
      orb: cardinal.distance,
      score: 10 * (1 - cardinal.distance / 10),
      type: 'cardinal'
    });
  }
  ```
  
  });
  
  // Tier 3: Uranus, Neptune, Pluto
  [‘uranus’, ‘neptune’, ‘pluto’].forEach(planet => {
  const degree = positions[planet];
  const cardinal = isNearCardinal(degree);
  
  ```
  if (cardinal.isNear) {
    aspects.tier3.push({
      planet,
      degree,
      aspect: cardinal.cardinalDegree,
      orb: cardinal.distance,
      score: 5 * (1 - cardinal.distance / 10),
      type: 'cardinal'
    });
  }
  ```
  
  });
  
  return aspects;
  };
  
  // Calculate total confluence score
  export const calculateConfluenceScore = (date = new Date()) => {
  const lunarPhase = getLunarPhase(date);
  const aspects = calculatePlanetaryAspects(date);
  
  let totalScore = lunarPhase.weight;
  
  aspects.tier1.forEach(a => totalScore += a.score);
  aspects.tier2.forEach(a => totalScore += a.score);
  aspects.tier3.forEach(a => totalScore += a.score);
  
  return {
  total: Math.min(totalScore, 100),
  lunar: lunarPhase,
  aspects,
  breakdown: {
  lunarWeight: lunarPhase.weight,
  tier1Score: aspects.tier1.reduce((sum, a) => sum + a.score, 0),
  tier2Score: aspects.tier2.reduce((sum, a) => sum + a.score, 0),
  tier3Score: aspects.tier3.reduce((sum, a) => sum + a.score, 0)
  }
  };
  };