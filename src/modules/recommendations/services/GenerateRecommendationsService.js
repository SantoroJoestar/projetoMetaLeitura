import { AppError } from '../../../core/errors/AppError.js';
import { repositories } from '../../shared/container/repositories.js';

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
  energizado: ({ books }) => {
    return books
      .filter((book) => book.status !== 'completed')
      .sort((a, b) => b.totalPages - a.totalPages)
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Você está energizado! Avance na leitura mais desafiadora.',
      }));
  },
  cansado: ({ books }) => {
    const lightReads = books
      .filter((book) => book.totalPages <= 200)
      .sort((a, b) => a.totalPages - b.totalPages)
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Leitura curta para manter o hábito sem sobrecarregar.',
      }));

    return lightReads.length > 0 ? lightReads : [];
  },
  focado: ({ books }) => {
    return books
      .filter((book) => book.status === 'reading')
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Concentre-se nos livros que já estão em andamento.',
      }));
  },
  relaxado: ({ books }) => {
    return books
      .filter((book) => book.genre === 'fantasia' || book.genre === 'romance')
      .slice(0, 3)
      .map((book) => ({
        title: book.title,
        author: book.author,
        genre: book.genre,
        source: 'biblioteca',
        reason: 'Permita-se histórias envolventes para relaxar.',
      }));
  },
};

export class GenerateRecommendationsService {
  constructor(usersRepository, booksRepository) {
    this.usersRepository = usersRepository;
    this.booksRepository = booksRepository;
  }

  async execute({ userId, mood }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const books = await this.booksRepository.findByUserId(userId);

    const context = { user, books };
    const normalizedMood = mood?.toLowerCase();
    const strategy = normalizedMood ? moodStrategies[normalizedMood] : null;

    let recommendations = strategy ? strategy(context) : [];

    if (recommendations.length === 0) {
      const preferredGenres = user.preferredGenres?.length > 0 ? user.preferredGenres : null;

      recommendations = books
        .filter((book) => {
          if (!preferredGenres) {
            return true;
          }
          return preferredGenres.includes(book.genre);
        })
        .slice(0, 3)
        .map((book) => ({
          title: book.title,
          author: book.author,
          genre: book.genre,
          source: 'biblioteca',
          reason: 'Baseado nos gêneros preferidos informados no seu perfil.',
        }));
    }

    if (recommendations.length < 3) {
      const remaining = 3 - recommendations.length;
      const curated = curatedSuggestions
        .filter((suggestion) => !normalizedMood || suggestion.mood === normalizedMood)
        .slice(0, remaining)
        .map((suggestion) => ({
          ...suggestion,
          source: 'curadoria',
        }));

      recommendations = [...recommendations, ...curated];
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        mood: normalizedMood ?? 'neutro',
      },
      recommendations,
    };
  }
}

export function makeGenerateRecommendationsService() {
  return new GenerateRecommendationsService(repositories.users, repositories.books);
}


