import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { GuidebookPage } from './pages/GuidebookPage';

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const lessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/lesson/$lessonId',
  component: LessonPage,
});

const guidebookRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/guidebook/$unitId',
  component: GuidebookPage,
});

const routeTree = rootRoute.addChildren([indexRoute, lessonRoute, guidebookRoute]);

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
