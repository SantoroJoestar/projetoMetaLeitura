import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { usersRouter } from '../../users/routes/users.routes.js';
import { booksRouter } from '../../books/routes/books.routes.js';
import { goalsRouter } from '../../goals/routes/goals.routes.js';
import { readingSessionsRouter } from '../../readingSessions/routes/readingSessions.routes.js';
import { badgesRouter } from '../../badges/routes/badges.routes.js';
import { recommendationsRouter } from '../../recommendations/routes/recommendations.routes.js';
import { friendshipsRouter } from '../../friendships/routes/friendships.routes.js';
import { notificationsRouter } from '../../notifications/routes/notifications.routes.js';
import { postsRouter } from '../../posts/routes/posts.routes.js';
import { chatRouter } from '../../chat/routes/chat.routes.js';
import { communitiesRouter } from '../../communities/routes/communities.routes.js';
import { authRouter } from '../../auth/routes/auth.routes.js';
import { ensureAuthenticated } from '../../../core/middlewares/ensureAuthenticated.js';

const routes = Router();

routes.use('/auth', authRouter);
routes.use('/health', healthRouter);

routes.use(ensureAuthenticated);
routes.use('/users', usersRouter);
routes.use('/books', booksRouter);
routes.use('/goals', goalsRouter);
routes.use('/reading-sessions', readingSessionsRouter);
routes.use('/badges', badgesRouter);
routes.use('/recommendations', recommendationsRouter);
routes.use('/friends', friendshipsRouter);
routes.use('/notifications', notificationsRouter);
routes.use('/posts', postsRouter);
routes.use('/chat', chatRouter);
routes.use('/communities', communitiesRouter);

export { routes };


