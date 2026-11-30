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

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps<{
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
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

function renderChart() {
  if (!canvasRef.value) return
  if (chartInstance) {
    chartInstance.destroy()
  }

  chartInstance = new Chart(canvasRef.value, {
    type: 'bar',
    data: {
      labels: ['Event Aktif', 'Peserta Hadir', 'Total Leads', 'SP 30 Hari'],
      datasets: [
        {
          label: 'Indonesia Barat (Staff 1 · 30 Cabang)',
          data: [
            props.baratData.events,
            props.baratData.participants,
            props.baratData.leads,
            props.baratData.orders30d,
          ],
          backgroundColor: '#1E293B',
          borderRadius: 4,
          barPercentage: 0.72,
          categoryPercentage: 0.65,
        },
        {
          label: 'Indonesia Timur (Staff 2 · 29 Cabang)',
          data: [
            props.timurData.events,
            props.timurData.participants,
            props.timurData.leads,
            props.timurData.orders30d,
          ],
          backgroundColor: '#C8102E',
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
            color: '#263445',
            font: {
              family: 'Figtree, sans-serif',
              size: 11,
              weight: 600,
            },
          },
        },
        tooltip: {
          backgroundColor: '#203B5B',
          titleFont: { family: 'Figtree, sans-serif', size: 12, weight: 700 },
          bodyFont: { family: 'Figtree, sans-serif', size: 11 },
          padding: 10,
          cornerRadius: 6,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: '#E0E5EB' },
          ticks: {
            color: '#64748B',
            font: { family: 'Figtree, sans-serif', size: 11, weight: 600 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#E0E5EB' },
          border: { display: false },
          ticks: {
            color: '#64748B',
            font: { family: 'Figtree, sans-serif', size: 11 },
          },
        },
      },
    },
  })
}

watch(() => [props.baratData, props.timurData], renderChart, { deep: true })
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
