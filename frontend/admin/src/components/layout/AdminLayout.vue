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
  <div class="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col antialiased font-sans transition-colors duration-200 print:bg-white print:min-h-0 print:p-0 print:m-0">
    <!-- Fixed Top Admin Bar -->
    <TopNavbar
      :sidebar-open="sidebarOpen"
      @toggle-sidebar="toggleSidebar"
      class="print:hidden"
    />

    <!-- Main Container -->
    <div class="flex flex-1 pt-16 print:pt-0">
      <!-- Fixed Left Sidebar -->
      <Sidebar
        :is-open="sidebarOpen"
        @close="closeSidebar"
        @collapsed-change="onCollapsedChange"
        class="print:hidden"
      />

      <!-- Backdrop for mobile drawer -->
      <div
        v-if="sidebarOpen"
        @click="closeSidebar"
        class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden transition-opacity duration-200 print:hidden"
      ></div>

      <!-- Main Content Area — margin adapts to sidebar collapsed state -->
      <main
        class="flex-1 p-3 sm:p-6 lg:p-8 max-w-full overflow-x-hidden min-h-[calc(100vh-4rem)] transition-all duration-200 print:p-0 print:m-0 print:min-h-0 print:max-w-none print:w-full"
        :class="sidebarCollapsed ? 'md:ml-14 print:md:ml-0' : 'md:ml-64 print:md:ml-0'"
      >
        <div class="max-w-7xl mx-auto w-full print:max-w-none print:w-full print:m-0 print:p-0">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
