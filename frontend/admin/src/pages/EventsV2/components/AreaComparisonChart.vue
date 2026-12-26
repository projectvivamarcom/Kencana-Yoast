<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'
import { useTheme } from '../../../composables/useTheme'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const { isDark } = useTheme()

const props = withDefaults(defineProps<{
  baratData: {
    events: number
    participants: number
    leads: number
    orders30d: number
  }
  timurData: {
    events: number
    participants: number
    leads: number
    orders30d: number
  }
  baratCount?: number
  timurCount?: number
}>(), {
  baratCount: 30,
  timurCount: 29,
})

const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

function renderChart() {
  if (!canvasRef.value) return
  if (chartInstance) {
    chartInstance.destroy()
  }

  const dark = isDark.value

  chartInstance = new Chart(canvasRef.value, {
    type: 'bar',
    data: {
      labels: ['Event Aktif', 'Peserta Hadir', 'Total Leads', 'SP 30 Hari'],
      datasets: [
        {
          label: `Barat (${props.baratCount} Cabang)`,
          data: [
            props.baratData.events,
            props.baratData.participants,
            props.baratData.leads,
            props.baratData.orders30d,
          ],
          backgroundColor: dark ? '#38bdf8' : '#1E293B',
          borderRadius: 4,
          barPercentage: 0.72,
          categoryPercentage: 0.65,
        },
        {
          label: `Timur (${props.timurCount} Cabang)`,
          data: [
            props.timurData.events,
            props.timurData.participants,
            props.timurData.leads,
            props.timurData.orders30d,
          ],
          backgroundColor: dark ? '#ef4444' : '#C8102E',
          borderRadius: 4,
          barPercentage: 0.72,
          categoryPercentage: 0.65,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            padding: 16,
            color: dark ? '#cbd5e1' : '#263445',
            font: {
              family: 'Figtree, sans-serif',
              size: 12,
              weight: 600,
            },
          },
        },
        tooltip: {
          backgroundColor: dark ? '#1e293b' : '#203B5B',
          borderColor: dark ? '#334155' : 'transparent',
          borderWidth: dark ? 1 : 0,
          titleColor: '#f8fafc',
          bodyColor: '#e2e8f0',
          titleFont: { family: 'Figtree, sans-serif', size: 12, weight: 700 },
          bodyFont: { family: 'Figtree, sans-serif', size: 12 },
          padding: 10,
          cornerRadius: 6,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: dark ? 'rgba(148, 163, 184, 0.16)' : '#E0E5EB' },
          ticks: {
            color: dark ? '#94a3b8' : '#64748B',
            font: { family: 'Figtree, sans-serif', size: 12, weight: 600 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: dark ? 'rgba(148, 163, 184, 0.16)' : '#E0E5EB' },
          border: { display: false },
          ticks: {
            color: dark ? '#94a3b8' : '#64748B',
            font: { family: 'Figtree, sans-serif', size: 12 },
          },
        },
      },
    },
  })
}

watch(() => [props.baratData, props.timurData, isDark.value], renderChart, { deep: true })
onMounted(renderChart)
onBeforeUnmount(() => {
  if (chartInstance) chartInstance.destroy()
})
</script>

<template>
  <div class="h-64 w-full">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>
