import { BadgeCategory } from '../domain/Badge.js';
import { BadgeCriteriaType } from './criteriaTypes.js';

function createBadgeDefinitions(definitions, { type, category, descriptionBuilder }) {
  return definitions.map((definition) => ({
    code: `${type}_${definition.threshold}`,
    name: `${definition.emoji} ${definition.name}`,
    description: descriptionBuilder(definition.threshold),
    points: definition.points ?? 50,
    category,
    icon: definition.emoji,
    criteria: {
      type,
      threshold: definition.threshold,
    },
  }));
}

const pageBadges = createBadgeDefinitions(
  [
    { threshold: 50, emoji: '📘', name: 'Virada de Página', points: 50 },
    { threshold: 100, emoji: '📙', name: 'Leitor Constante', points: 55 },
    { threshold: 200, emoji: '📗', name: 'Maratonista Literário', points: 60 },
    { threshold: 300, emoji: '📕', name: 'Devora Capítulos', points: 70 },
    { threshold: 500, emoji: '📚', name: 'Colecionador de Páginas', points: 80 },
    { threshold: 800, emoji: '📖', name: 'Saga Completa', points: 90 },
    { threshold: 1000, emoji: '📔', name: 'Biblioteca Viva', points: 95 },
    { threshold: 1500, emoji: '📒', name: 'Guardião das Histórias', points: 100 },
    { threshold: 2000, emoji: '📓', name: 'Enciclopédia Andante', points: 110 },
  ],
  {
    type: BadgeCriteriaType.TOTAL_PAGES,
    category: BadgeCategory.VOLUME,
    descriptionBuilder: (threshold) => `Some ${threshold} páginas lidas no total.`,
  },
);

const minuteBadges = createBadgeDefinitions(
  [
    { threshold: 60, emoji: '⏱️', name: 'Relógio Literário', points: 50 },
    { threshold: 120, emoji: '🕒', name: 'Maratona de 2h', points: 55 },
    { threshold: 240, emoji: '🕓', name: 'Leitor Resistente', points: 65 },
    { threshold: 480, emoji: '🕕', name: 'Guardiã(o) de 8h', points: 75 },
    { threshold: 720, emoji: '🕗', name: 'Fôlego de 12h', points: 90 },
    { threshold: 1000, emoji: '🕛', name: 'Crononauta Literário', points: 110 },
  ],
  {
    type: BadgeCriteriaType.TOTAL_MINUTES,
    category: BadgeCategory.CONSISTENCY,
    descriptionBuilder: (threshold) => `Registre ${threshold} minutos de leitura.`,
  },
);

const sessionBadges = createBadgeDefinitions(
  [
    { threshold: 5, emoji: '📝', name: 'Hábito Iniciado', points: 50 },
    { threshold: 10, emoji: '🗒️', name: 'Rotina Garantida', points: 60 },
    { threshold: 20, emoji: '📆', name: 'Agenda Literária', points: 75 },
    { threshold: 40, emoji: '🗓️', name: 'Mentor das Sessões', points: 95 },
  ],
  {
    type: BadgeCriteriaType.TOTAL_SESSIONS,
    category: BadgeCategory.CONSISTENCY,
    descriptionBuilder: (threshold) => `Registre ${threshold} sessões de leitura.`,
  },
);

const booksCompletedBadges = createBadgeDefinitions(
  [
    { threshold: 1, emoji: '🏁', name: 'Primeiro Término', points: 50 },
    { threshold: 3, emoji: '🥉', name: 'Trinca Concluída', points: 60 },
    { threshold: 5, emoji: '🥈', name: 'Coleção Completa', points: 70 },
    { threshold: 10, emoji: '🥇', name: 'Dez Livros Lidos', points: 85 },
    { threshold: 15, emoji: '🏆', name: 'Quinze Lendas', points: 95 },
    { threshold: 25, emoji: '🎖️', name: 'Maratonista de Livros', points: 110 },
  ],
  {
    type: BadgeCriteriaType.BOOKS_COMPLETED,
    category: BadgeCategory.VOLUME,
    descriptionBuilder: (threshold) => `Finalize ${threshold} livros.`,
  },
);

const genreBadges = createBadgeDefinitions(
  [
    { threshold: 3, emoji: '🎭', name: 'Versátil de Estilos', points: 60 },
    { threshold: 5, emoji: '🌈', name: 'Eclético Literário', points: 80 },
    { threshold: 8, emoji: '🧭', name: 'Explorador de Gêneros', points: 100 },
  ],
  {
    type: BadgeCriteriaType.GENRES_VARIETY,
    category: BadgeCategory.DIVERSITY,
    descriptionBuilder: (threshold) => `Leia livros de ${threshold} gêneros diferentes.`,
  },
);

const friendsBadges = createBadgeDefinitions(
  [
    { threshold: 1, emoji: '🤝', name: 'Clube Iniciado', points: 50 },
    { threshold: 3, emoji: '👥', name: 'Círculo Ativo', points: 65 },
    { threshold: 5, emoji: '🫂', name: 'Clube da Leitura', points: 80 },
    { threshold: 8, emoji: '🌐', name: 'Rede Literária', points: 95 },
  ],
  {
    type: BadgeCriteriaType.FRIENDS_COUNT,
    category: BadgeCategory.COMMUNITY,
    descriptionBuilder: (threshold) => `Conquiste ${threshold} amizades na plataforma.`,
  },
);

const goalsBadges = createBadgeDefinitions(
  [
    { threshold: 1, emoji: '🎯', name: 'Meta Cumprida', points: 55 },
    { threshold: 3, emoji: '✅', name: 'Trinca Realizada', points: 70 },
    { threshold: 5, emoji: '🏅', name: 'Campeão de Metas', points: 85 },
    { threshold: 8, emoji: '🥇', name: 'Estratéga Literário', points: 100 },
  ],
  {
    type: BadgeCriteriaType.GOALS_COMPLETED,
    category: BadgeCategory.CONSISTENCY,
    descriptionBuilder: (threshold) => `Complete ${threshold} metas de leitura.`,
  },
);

const readingDaysBadges = createBadgeDefinitions(
  [
    { threshold: 3, emoji: '📅', name: 'Tríduo Literário', points: 55 },
    { threshold: 7, emoji: '🗓️', name: 'Semana Firme', points: 70 },
    { threshold: 14, emoji: '🗓️', name: 'Quinzena Focada', points: 85 },
    { threshold: 30, emoji: '📆', name: 'Mês Completo', points: 110 },
  ],
  {
    type: BadgeCriteriaType.READING_DAYS,
    category: BadgeCategory.CONSISTENCY,
    descriptionBuilder: (threshold) => `Leia em ${threshold} dias diferentes.`,
  },
);

const moodBadges = createBadgeDefinitions(
  [
    { threshold: 3, emoji: '🎢', name: 'Explorador de Humores', points: 60 },
    { threshold: 5, emoji: '🌦️', name: 'Mestre do Humor', points: 85 },
  ],
  {
    type: BadgeCriteriaType.MOOD_VARIETY,
    category: BadgeCategory.DIVERSITY,
    descriptionBuilder: (threshold) => `Registre leituras em ${threshold} humores distintos.`,
  },
);

const longestSessionBadges = createBadgeDefinitions(
  [
    { threshold: 30, emoji: '🔥', name: 'Foco Intenso', points: 55 },
    { threshold: 60, emoji: '💡', name: 'Imersão Profunda', points: 70 },
    { threshold: 90, emoji: '⚡', name: 'Maratona Concentrada', points: 85 },
    { threshold: 120, emoji: '🌟', name: 'Imersão Épica', points: 110 },
  ],
  {
    type: BadgeCriteriaType.LONGEST_SESSION,
    category: BadgeCategory.CONSISTENCY,
    descriptionBuilder: (threshold) => `Realize uma sessão de ${threshold} minutos.`,
  },
);

const booksAddedBadges = createBadgeDefinitions(
  [
    { threshold: 3, emoji: '🧺', name: 'Estante Crescendo', points: 50 },
    { threshold: 6, emoji: '🗃️', name: 'Curador Literário', points: 65 },
    { threshold: 10, emoji: '🪜', name: 'Estante Completa', points: 80 },
    { threshold: 15, emoji: '🏛️', name: 'Guardião da Biblioteca', points: 100 },
  ],
  {
    type: BadgeCriteriaType.BOOKS_ADDED,
    category: BadgeCategory.VOLUME,
    descriptionBuilder: (threshold) => `Cadastre ${threshold} livros na sua biblioteca.`,
  },
);

export const emojiBadges = [
  ...pageBadges,
  ...minuteBadges,
  ...sessionBadges,
  ...booksCompletedBadges,
  ...genreBadges,
  ...friendsBadges,
  ...goalsBadges,
  ...readingDaysBadges,
  ...moodBadges,
  ...longestSessionBadges,
  ...booksAddedBadges,
];


