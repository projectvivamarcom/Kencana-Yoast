<script setup lang="ts">
import { ref } from 'vue'
import TopNavbar from './TopNavbar.vue'
import Sidebar from './Sidebar.vue'

const sidebarOpen = ref(false)

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const closeSidebar = () => {
  sidebarOpen.value = false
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
      />

      <!-- Backdrop for mobile drawer -->
      <div 
        v-if="sidebarOpen" 
        @click="closeSidebar" 
        class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden transition-opacity duration-200"
      ></div>

      <!-- Main Content Area -->
      <main class="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 max-w-full overflow-x-hidden min-h-[calc(100vh-4rem)]">
        <div class="max-w-7xl mx-auto">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
