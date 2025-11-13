import { Repository } from '../../../core/interfaces/Repository.js';

export class UsersRepository extends Repository {
  findByEmail() {
    throw new Error('Método findByEmail não foi implementado.');
  }

  findManyByIds() {
    throw new Error('Método findManyByIds não foi implementado.');
  }
}



