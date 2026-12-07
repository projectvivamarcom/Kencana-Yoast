<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import Toast from 'primevue/toast'
import AdminLayout from './components/layout/AdminLayout.vue'
import { useAuthStore } from './stores/authStore'

const route = useRoute()
const authStore = useAuthStore()

const isAuthOrErrorPage = computed(() => {
  return (
    Boolean(route.meta?.guestOnly) ||
    route.path === '/login' ||
    route.path === '/reset-password' ||
    route.path === '/unauthorized'
  )
})

function syncAuthOnFocus() {
  if (authStore.token && document.visibilityState !== 'hidden') {
    void authStore.fetchCurrentUser()
  }
}

onMounted(() => {
  window.addEventListener('focus', syncAuthOnFocus)
  document.addEventListener('visibilitychange', syncAuthOnFocus)
})

onUnmounted(() => {
  window.removeEventListener('focus', syncAuthOnFocus)
  document.removeEventListener('visibilitychange', syncAuthOnFocus)
})
</script>

<template>
  <Toast position="top-right" />
  <div v-if="isAuthOrErrorPage">
    <router-view />
  </div>
  <AdminLayout v-else>
    <router-view />
  </AdminLayout>
</template>
