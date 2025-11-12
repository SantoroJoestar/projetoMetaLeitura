import { AppError } from '../../../core/errors/AppError.js';
import { repositories } from '../../shared/container/repositories.js';
import { SearchExternalBooksService } from '../../books/services/SearchExternalBooksService.js';

const curatedSuggestions = [
  {
    title: 'Pequenas Grandes Mentiras',
    author: 'Liane Moriarty',
    genre: 'ficção',
    mood: 'relaxado',
    reason: 'Narrativa envolvente e capítulos curtos para leitura leve.',
  },
  {
    title: 'O Hobbit',
    author: 'J. R. R. Tolkien',
    genre: 'fantasia',
    mood: 'energizado',
    reason: 'Aventura clássica para momentos de maior energia.',
  },
  {
    title: 'O Conto da Aia',
    author: 'Margaret Atwood',
    genre: 'distopia',
    mood: 'focado',
    reason: 'Leitura densa para quem busca reflexão profunda.',
  },
  {
    title: 'Manual de Sobrevivência do Ansioso Moderado',
    author: 'Augusto Cury',
    genre: 'autoajuda',
    mood: 'cansado',
    reason: 'Texto leve com capítulos curtos e mensagens motivacionais.',
  },
];

const moodStrategies = {
  energizado: ({ books }) =>
    books
      .filter((book) => book.status !== 'completed')
      .sort((a, b) => b.totalPages - a.totalPages)
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Você está energizado! Avance em leituras longas ou desafiadoras.',
      })),
  cansado: ({ books }) =>
    books
      .filter((book) => book.totalPages <= 200)
      .sort((a, b) => a.totalPages - b.totalPages)
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Leitura curta para manter o hábito sem sobrecarregar.',
      })),
  focado: ({ books }) =>
    books
      .filter((book) => book.status === 'reading')
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Aproveite a concentração para avançar no que já está em andamento.',
      })),
  relaxado: ({ books }) =>
    books
      .filter((book) => ['fantasia', 'romance', 'ficção'].includes(book.genre))
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Histórias envolventes para momentos de descanso.',
      })),
};

const moodKeywords = {
  energizado: ['aventura', 'ação', 'ficção científica'],
  cansado: ['contos curtos', 'crônicas', 'humor'],
  focado: ['não ficção', 'biografia', 'história'],
  relaxado: ['romance', 'fantasia leve', 'jovem adulto'],
};

export class GenerateRecommendationsService {
  constructor(usersRepository, booksRepository, searchExternalBooksService) {
    this.usersRepository = usersRepository;
    this.booksRepository = booksRepository;
    this.searchExternalBooksService = searchExternalBooksService;
  }

  async execute({ userId, mood }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const books = await this.booksRepository.findByUserId(userId);
    const normalizedMood = mood?.toLowerCase() ?? 'neutro';
    const strategy = moodStrategies[normalizedMood];

    const usedTitles = new Set();
    const recommendations = [];

    const pushRecommendations = (items) => {
      for (const item of items) {
        if (!item?.title) continue;
        const key = item.title.toLowerCase();
        if (usedTitles.has(key)) continue;
        recommendations.push(item);
        usedTitles.add(key);
        if (recommendations.length >= 3) break;
      }
    };

    if (strategy) {
      pushRecommendations(strategy({ user, books }));
    }

    if (recommendations.length < 3) {
      const preferred = this.#fromPreferredGenres(user, books);
      pushRecommendations(preferred);
    }

    if (recommendations.length < 3 && this.searchExternalBooksService) {
      const query = this.#buildKeywordQuery(normalizedMood, user);
      if (query) {
        try {
          const external = await this.searchExternalBooksService.execute({ query });
          const mapped = external.map((item) => ({
            title: item.title,
            author: item.author,
            genre: item.genre,
            source: 'google_books',
            reason: this.#buildExternalReason(normalizedMood),
          }));
          pushRecommendations(mapped);
        } catch {
          // ignora erros da API externa e continua com curadoria
        }
      }
    }

    if (recommendations.length < 3) {
      const curated = curatedSuggestions
        .filter((suggestion) => suggestion.mood === normalizedMood || normalizedMood === 'neutro')
        .map((suggestion) => ({
          ...suggestion,
          source: 'curadoria',
        }));
      pushRecommendations(curated);
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        mood: normalizedMood,
      },
      recommendations,
    };
  }

  #fromPreferredGenres(user, books) {
    if (!user.preferredGenres?.length) {
      return [];
    }

    return user.preferredGenres
      .flatMap((genre) =>
        books
          .filter((book) => book.genre === genre)
          .slice(0, 1)
          .map((book) => ({
            title: book.title,
            author: book.author,
            genre: book.genre,
            source: 'biblioteca',
            reason: `Você gosta de ${genre}. Continue explorando esse estilo!`,
          })),
      )
      .slice(0, 3);
  }

  #buildKeywordQuery(normalizedMood, user) {
    const keywords = new Set();

    if (moodKeywords[normalizedMood]) {
      moodKeywords[normalizedMood].forEach((word) => keywords.add(word));
    }

    if (user.preferredGenres?.length) {
      user.preferredGenres.slice(0, 2).forEach((genre) => keywords.add(genre));
    }

    if (keywords.size === 0) {
      return null;
    }

    keywords.add('livro');
    return Array.from(keywords).join(' ');
  }

  #buildExternalReason(normalizedMood) {
    switch (normalizedMood) {
      case 'energizado':
        return 'Sugerido para canalizar sua energia em uma nova aventura.';
      case 'cansado':
        return 'Opção leve e acolhedora para descansar lendo.';
      case 'focado':
        return 'Indicado para quem busca aprofundar conhecimentos com foco.';
      case 'relaxado':
        return 'História agradável para acompanhar um momento relaxado.';
      default:
        return 'Selecionamos este título a partir de tendências e preferências gerais.';
    }
  }
}

export function makeGenerateRecommendationsService() {
  return new GenerateRecommendationsService(
    repositories.users,
    repositories.books,
    new SearchExternalBooksService(),
  );
}

