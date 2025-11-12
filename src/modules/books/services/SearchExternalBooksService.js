import { AppError } from '../../../core/errors/AppError.js';
import { env } from '../../../config/env.js';

const GOOGLE_BOOKS_API = 'https://www.googleapis.com/books/v1/volumes';

export class SearchExternalBooksService {
  async execute({ query }) {
    if (!query || !query.trim()) {
      throw new AppError('Termo de busca inválido.', { statusCode: 400 });
    }

    const params = new URLSearchParams({
      q: query.trim(),
      maxResults: '10',
      langRestrict: 'pt',
      printType: 'books',
    });

    if (env.googleBooksApiKey) {
      params.append('key', env.googleBooksApiKey);
    }

    const response = await fetch(`${GOOGLE_BOOKS_API}?${params.toString()}`);

    if (!response.ok) {
      throw new AppError('Não foi possível consultar a API do Google Books.', {
        statusCode: response.status,
      });
    }

    const payload = await response.json();

    if (!payload.items?.length) {
      return [];
    }

    return payload.items.map((item) => {
      const info = item.volumeInfo ?? {};
      return {
        id: item.id,
        title: info.title ?? 'Título desconhecido',
        author: info.authors?.[0] ?? info.authors?.join(', ') ?? 'Autor desconhecido',
        pageCount: info.pageCount ?? null,
        genre: info.categories?.[0] ?? null,
        language: info.language ?? null,
        coverUrl: info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail ?? null,
        publishedAt: info.publishedDate ?? null,
        description: info.description ?? '',
      };
    });
  }
}


