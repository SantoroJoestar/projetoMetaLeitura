import { UsersRepository } from './UsersRepository.js';
import { InMemoryRepository } from '../../shared/repositories/InMemoryRepository.js';

export class InMemoryUsersRepository extends UsersRepository {
  constructor() {
    super();
    this.baseRepository = new InMemoryRepository('users');
  }

  create(user) {
    return this.baseRepository.create(user);
  }

  findById(id) {
    return this.baseRepository.findById(id);
  }

  findAll() {
    return this.baseRepository.findAll();
  }

  update(id, updater) {
    return this.baseRepository.update(id, updater);
  }

  delete(id) {
    return this.baseRepository.delete(id);
  }

  findByEmail(email) {
    return this.baseRepository.findAll().find((user) => user.email === email) ?? null;
  }
}


