import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateBookController } from '../factories/makeCreateBookController.js';
import { makeListUserBooksController } from '../factories/makeListUserBooksController.js';
import { makeUpdateBookProgressController } from '../factories/makeUpdateBookProgressController.js';

const booksRouter = Router();

const createBookController = makeCreateBookController();
const listUserBooksController = makeListUserBooksController();
const updateBookProgressController = makeUpdateBookProgressController();

booksRouter.post('/', asyncHandler((req, res) => createBookController.handle(req, res)));
booksRouter.get('/', asyncHandler((req, res) => listUserBooksController.handle(req, res)));
booksRouter.patch('/:bookId/progress', asyncHandler((req, res) => updateBookProgressController.handle(req, res)));

export { booksRouter };

