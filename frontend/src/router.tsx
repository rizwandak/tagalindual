import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import { getStoredLearnerName } from './api/local';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { GuidebookPage } from './pages/GuidebookPage';
import { LoginPage } from './pages/LoginPage';

function requireLearnerName() {
  if (!getStoredLearnerName()) {
    throw redirect({ to: '/login' });
  }
}

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: requireLearnerName,
  component: HomePage,
});

const lessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/lesson/$lessonId',
  beforeLoad: requireLearnerName,
  component: LessonPage,
});

const guidebookRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/guidebook/$unitId',
  beforeLoad: requireLearnerName,
  component: GuidebookPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  indexRoute,
  lessonRoute,
  guidebookRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
