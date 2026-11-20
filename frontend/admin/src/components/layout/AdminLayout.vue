<script setup lang="ts">
import { ref } from 'vue'
import TopNavbar from './TopNavbar.vue'
import Sidebar from './Sidebar.vue'

const sidebarOpen = ref(false)
const sidebarCollapsed = ref(localStorage.getItem('kencana_sidebar_collapsed') === 'true')

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const closeSidebar = () => {
  sidebarOpen.value = false
}

const onCollapsedChange = (val: boolean) => {
  sidebarCollapsed.value = val
}
</script>

<template>
  <div class="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col antialiased font-sans transition-colors duration-200">
    <!-- Fixed Top Admin Bar -->
    <TopNavbar
      :sidebar-open="sidebarOpen"
      @toggle-sidebar="toggleSidebar"
    />

    <!-- Main Container -->
    <div class="flex flex-1 pt-16">
      <!-- Fixed Left Sidebar -->
      <Sidebar
        :is-open="sidebarOpen"
        @close="closeSidebar"
        @collapsed-change="onCollapsedChange"
      />

      <!-- Backdrop for mobile drawer -->
      <div
        v-if="sidebarOpen"
        @click="closeSidebar"
        class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden transition-opacity duration-200"
      ></div>

      <!-- Main Content Area — margin adapts to sidebar collapsed state -->
      <main
        class="flex-1 p-3 sm:p-6 lg:p-8 max-w-full overflow-x-hidden min-h-[calc(100vh-4rem)] transition-all duration-200"
        :class="sidebarCollapsed ? 'md:ml-14' : 'md:ml-64'"
      >
        <div class="max-w-7xl mx-auto w-full">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
