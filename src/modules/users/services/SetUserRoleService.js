import { AppError } from '../../../core/errors/AppError.js';
import { UserRole } from '../domain/User.js';

export class SetUserRoleService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({ requesterId, targetUserId, role }) {
    if (!Object.values(UserRole).includes(role)) {
      throw new AppError('Cargo informado é inválido.', { statusCode: 400 });
    }

    const [requester, targetUser] = await Promise.all([
      this.usersRepository.findById(requesterId),
      this.usersRepository.findById(targetUserId),
    ]);

    if (!requester) {
      throw new AppError('Usuário autenticado não encontrado.', { statusCode: 404 });
    }

    if (requester.role !== UserRole.ADMIN) {
      throw new AppError('Apenas administradores podem alterar cargos.', { statusCode: 403 });
    }

    if (!targetUser) {
      throw new AppError('Usuário alvo não encontrado.', { statusCode: 404 });
    }

    if (targetUser.role === role) {
      const { passwordHash, ...safe } = targetUser;
      return safe;
    }

    const updated = await this.usersRepository.update(targetUserId, { role });

    if (!updated) {
      throw new AppError('Não foi possível atualizar o cargo do usuário.', { statusCode: 500 });
    }

    const { passwordHash, ...safe } = updated;
    return safe;
  }
}


