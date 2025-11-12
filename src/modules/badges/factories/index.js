import { InMemoryBadgesRepository } from '../repositories/InMemoryBadgesRepository.js';
import { ListBadgesService } from '../services/ListBadgesService.js';
import { ListUserBadgesService } from '../services/ListUserBadgesService.js';
import { UnlockBadgeService } from '../services/UnlockBadgeService.js';
import { ListBadgesController } from '../controllers/ListBadgesController.js';
import { ListUserBadgesController } from '../controllers/ListUserBadgesController.js';
import { UnlockBadgeController } from '../controllers/UnlockBadgeController.js';
import { usersRepository } from '../../users/factories/index.js';
import { Badge } from '../domain/Badge.js';

const badgesRepository = new InMemoryBadgesRepository();

const defaultBadges = [
  {
    code: 'primeira-sessao',
    name: 'Primeira Sessão',
    description: 'Registre sua primeira sessão de leitura.',
    category: 'consistência',
    points: 50,
  },
  {
    code: 'meia-hora',
    name: '30 Minutinhos',
    description: 'Some 30 minutos de leitura no total.',
    category: 'volume',
    points: 75,
  },
  {
    code: 'primeiro-livro',
    name: 'Livro Concluído',
    description: 'Finalize um livro inteiro.',
    category: 'volume',
    points: 120,
  },
];

if (badgesRepository.findAll().length === 0) {
  defaultBadges.map((badgeData) => new Badge(badgeData)).forEach((badge) => badgesRepository.create(badge));
}

export function makeListBadgesController() {
  const service = new ListBadgesService(badgesRepository);
  return new ListBadgesController(service);
}

export function makeListUserBadgesController() {
  const service = new ListUserBadgesService(badgesRepository);
  return new ListUserBadgesController(service);
}

export function makeUnlockBadgeController() {
  const service = new UnlockBadgeService(badgesRepository, usersRepository);
  return new UnlockBadgeController(service);
}

export { badgesRepository };


