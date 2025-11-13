import { Repository } from '../../../core/interfaces/Repository.js';

export class MessagesRepository extends Repository {
  findByGeneralChannel() {
    throw new Error('Método findByGeneralChannel não foi implementado.');
  }

  findPrivateConversation() {
    throw new Error('Método findPrivateConversation não foi implementado.');
  }

  findByCommunity() {
    throw new Error('Método findByCommunity não foi implementado.');
  }
}


