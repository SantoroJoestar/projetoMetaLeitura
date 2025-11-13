import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateBookController } from '../factories/makeCreateBookController.js';
import { makeListUserBooksController } from '../factories/makeListUserBooksController.js';
import { makeUpdateBookProgressController } from '../factories/makeUpdateBookProgressController.js';
import { makeUpdateBookDetailsController } from '../factories/makeUpdateBookDetailsController.js';
import { makeDeleteBookController } from '../factories/makeDeleteBookController.js';
import { makeSearchExternalBooksController } from '../factories/makeSearchExternalBooksController.js';
import { makeRateBookController } from '../factories/makeRateBookController.js';
import { makeListBookRatingsController } from '../factories/makeListBookRatingsController.js';

const booksRouter = Router();

const createBookController = makeCreateBookController();
const listUserBooksController = makeListUserBooksController();
const updateBookProgressController = makeUpdateBookProgressController();
const updateBookDetailsController = makeUpdateBookDetailsController();
const deleteBookController = makeDeleteBookController();
const searchExternalBooksController = makeSearchExternalBooksController();
const rateBookController = makeRateBookController();
const listBookRatingsController = makeListBookRatingsController();

booksRouter.post('/', asyncHandler((req, res) => createBookController.handle(req, res)));
booksRouter.get(
  '/search',
  asyncHandler((req, res) => searchExternalBooksController.handle(req, res)),
);
booksRouter.get('/', asyncHandler((req, res) => listUserBooksController.handle(req, res)));
booksRouter.patch('/:bookId/progress', asyncHandler((req, res) => updateBookProgressController.handle(req, res)));
booksRouter.put('/:bookId', asyncHandler((req, res) => updateBookDetailsController.handle(req, res)));
booksRouter.delete('/:bookId', asyncHandler((req, res) => deleteBookController.handle(req, res)));

booksRouter.post(
  '/:bookId/ratings',
  asyncHandler((req, res) => rateBookController.handle(req, res)),
);

booksRouter.get(
  '/:bookId/ratings',
  asyncHandler((req, res) => listBookRatingsController.handle(req, res)),
);

export { booksRouter };

