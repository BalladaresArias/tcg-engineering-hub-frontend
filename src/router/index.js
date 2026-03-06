import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { guest: true }
    },
    {
      path: '/',
      redirect: '/projects'
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('../views/ProjectsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: () => import('../views/ProjectDetailView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/projects/:projectId/artifacts/:artifactId',
      name: 'artifact-detail',
      component: () => import('../views/ArtifactDetailView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/projects/:projectId/modules/:moduleId',
      name: 'module-detail',
      component: () => import('../views/ModuleDetailView.vue'),
      meta: { requiresAuth: true }
    },
  ]
})

// Guard de navegación
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.meta.guest && auth.isAuthenticated) {
    return { name: 'projects' }
  }
})

export default router
