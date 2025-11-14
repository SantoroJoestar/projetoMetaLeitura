import { AppError } from '../../../core/errors/AppError.js';
import { CommunityVisibility } from '../domain/Community.js';
import { CommunityMemberRole } from '../domain/CommunityMember.js';
import { UserRole } from '../../users/domain/User.js';

export class UpdateCommunityService {
  constructor(communitiesRepository, communityMembersRepository, usersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ communityId, requesterId, name, description, coverUrl, visibility }) {
    const [community, requester] = await Promise.all([
      this.communitiesRepository.findById(communityId),
      this.usersRepository.findById(requesterId),
    ]);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    if (!requester) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const isGlobalAdmin = requester.role === UserRole.ADMIN;

    let membership = null;
    if (!isGlobalAdmin) {
      membership = await this.communityMembersRepository.findByCommunityAndUser(
        communityId,
        requesterId,
      );

      const allowedRoles = [CommunityMemberRole.OWNER, CommunityMemberRole.ADMIN];

      if (!membership || !allowedRoles.includes(membership.role)) {
        throw new AppError('Você não possui permissão para editar esta comunidade.', {
          statusCode: 403,
        });
      }
    }

    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name ?? '').trim();
      if (!trimmed) {
        throw new AppError('Informe um nome válido para a comunidade.', { statusCode: 400 });
      }
      updates.name = trimmed;
    }

    if (description !== undefined) {
      updates.description = description ? String(description).trim() : '';
    }

    if (coverUrl !== undefined) {
      const formattedCover = coverUrl ? String(coverUrl).trim() : null;
      updates.coverUrl = formattedCover || null;
    }

    if (visibility !== undefined) {
      if (!Object.values(CommunityVisibility).includes(visibility)) {
        throw new AppError('Visibilidade informada é inválida.', { statusCode: 400 });
      }
      updates.visibility = visibility;
    }

    if (Object.keys(updates).length === 0) {
      return community;
    }

    const updated = await this.communitiesRepository.update(communityId, updates);

    if (!updated) {
      throw new AppError('Não foi possível atualizar a comunidade.', { statusCode: 500 });
    }

    return updated;
  }
}


