import { Badge } from '../domain/Badge.js';
import { emojiBadges } from '../constants/emojiBadges.js';

export async function initializeEmojiBadges(badgesRepository) {
  const existingBadges = await badgesRepository.findAll();
  const existingCodes = new Set(existingBadges.map((badge) => badge.code));

  for (const definition of emojiBadges) {
    if (existingCodes.has(definition.code)) {
      continue;
    }

    const badge = new Badge({
      code: definition.code,
      name: definition.name,
      description: definition.description,
      icon: definition.icon,
      points: definition.points,
      category: definition.category,
      criteria: definition.criteria,
    });

    await badgesRepository.create(badge);
  }
}


