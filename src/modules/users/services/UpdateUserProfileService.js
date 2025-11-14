import { AppError } from '../../../core/errors/AppError.js';

export class UpdateUserProfileService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({ userId, name, avatarUrl, preferredGenres, readingPreferences }) {
    if (!userId) {
      throw new AppError('Usuário não autenticado.', { statusCode: 401 });
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name ?? '').trim();
      if (!trimmed) {
        throw new AppError('Informe um nome válido.', { statusCode: 400 });
      }
      updates.name = trimmed;
    }

    if (avatarUrl !== undefined) {
      const nextAvatar = avatarUrl ? String(avatarUrl).trim() : null;
      updates.avatarUrl = nextAvatar || null;
    }

    if (preferredGenres !== undefined) {
      const genresArray = Array.isArray(preferredGenres)
        ? preferredGenres
        : String(preferredGenres ?? '')
            .split(',')
            .map((genre) => genre.trim())
            .filter(Boolean);
      updates.preferredGenres = genresArray;
    }

    if (readingPreferences !== undefined) {
      const currentPreferences = user.readingPreferences ?? {};
      const nextPreferences = { ...currentPreferences };

      if (readingPreferences.dailyMinutesTarget !== undefined) {
        const target = Number(readingPreferences.dailyMinutesTarget);
        if (!Number.isFinite(target) || target < 0) {
          throw new AppError('Meta diária deve ser um número maior ou igual a zero.', { statusCode: 400 });
        }
        nextPreferences.dailyMinutesTarget = target;
      }

      if (readingPreferences.preferredMood !== undefined) {
        nextPreferences.preferredMood = readingPreferences.preferredMood;
      }

      if (readingPreferences.preferredFormats !== undefined) {
        const formats = Array.isArray(readingPreferences.preferredFormats)
          ? readingPreferences.preferredFormats.filter(Boolean)
          : [];
        nextPreferences.preferredFormats = formats;
      }

      updates.readingPreferences = nextPreferences;
    }

    if (Object.keys(updates).length === 0) {
      const { passwordHash, ...safeUser } = user;
      return safeUser;
    }

    const updated = await this.usersRepository.update(userId, updates);

    if (!updated) {
      throw new AppError('Não foi possível atualizar o perfil.', { statusCode: 500 });
    }

    const { passwordHash, ...safeUser } = updated;
    return safeUser;
  }
}
