<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Toast from 'primevue/toast'
import AdminLayout from './components/layout/AdminLayout.vue'

const route = useRoute()

const isAuthOrErrorPage = computed(() => {
  return (
    Boolean(route.meta?.guestOnly) ||
    route.path === '/login' ||
    route.path === '/reset-password' ||
    route.path === '/unauthorized'
  )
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
