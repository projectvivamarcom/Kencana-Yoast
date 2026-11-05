<script setup lang="ts">
import { ref, watch } from 'vue'
import { Calendar, Eye, FileText, ChevronDown, ChevronUp } from 'lucide-vue-next'

const props = defineProps<{
  status: 'Published' | 'Draft' | 'Pending Review' | 'Archived'
  visibility?: 'Public' | 'Private' | 'Password protected'
  publishDate: string
  isEditMode?: boolean
  isSaving?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:status', val: 'Published' | 'Draft' | 'Pending Review' | 'Archived'): void
  (e: 'update:visibility', val: 'Public' | 'Private' | 'Password protected'): void
  (e: 'update:publishDate', val: string): void
  (e: 'saveDraft'): void
  (e: 'publish'): void
  (e: 'preview'): void
  (e: 'delete'): void
}>()

const isOpen = ref(true)

// Editing states
const isEditingStatus = ref(false)
const tempStatus = ref(props.status)

const isEditingVisibility = ref(false)
const tempVisibility = ref(props.visibility || 'Public')
const passwordValue = ref('')

const isEditingDate = ref(false)
const tempDate = ref(props.publishDate || '16 September 2026')

watch(() => props.status, (val) => { tempStatus.value = val })
watch(() => props.visibility, (val) => { tempVisibility.value = val || 'Public' })
watch(() => props.publishDate, (val) => { tempDate.value = val })

// Status actions
const handleSaveStatus = () => {
  emit('update:status', tempStatus.value)
  isEditingStatus.value = false
}
const handleCancelStatus = () => {
  tempStatus.value = props.status
  isEditingStatus.value = false
}

// Visibility actions
const handleSaveVisibility = () => {
  emit('update:visibility', tempVisibility.value)
  isEditingVisibility.value = false
}
const handleCancelVisibility = () => {
  tempVisibility.value = props.visibility || 'Public'
  isEditingVisibility.value = false
}

// Date actions
const handleSaveDate = () => {
  emit('update:publishDate', tempDate.value)
  isEditingDate.value = false
}
const handleCancelDate = () => {
  tempDate.value = props.publishDate
  isEditingDate.value = false
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#c3c4c7] dark:border-slate-800 rounded-[3px] shadow-xs mb-4">
    <!-- Header -->
    <div
      @click="isOpen = !isOpen"
      class="flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900 border-b border-[#c3c4c7] dark:border-slate-800 cursor-pointer select-none"
    >
      <span class="font-semibold text-[13px] text-[#1d2327] dark:text-slate-100">Publish</span>
      <button type="button" class="text-gray-500 hover:text-gray-800">
        <ChevronUp v-if="isOpen" class="w-4 h-4 text-[#50575e]" />
        <ChevronDown v-else class="w-4 h-4 text-[#50575e]" />
      </button>
    </div>

    <!-- Body -->
    <div v-show="isOpen" class="p-3.5 text-[13px] text-[#2c3338] dark:text-slate-200 space-y-3.5">
      <!-- Top Actions: Save Draft & Preview -->
      <div class="flex items-center justify-between pb-3 border-b border-[#f0f0f1] dark:border-slate-800">
        <button
          type="button"
          @click="emit('saveDraft')"
          :disabled="isSaving"
          class="border border-[#8c8f94] dark:border-slate-700 bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-700 text-[#2c3338] dark:text-slate-200 px-3 py-1 text-[13px] rounded-[3px] font-normal cursor-pointer transition-colors shadow-2xs"
        >
          Save Draft
        </button>
        <button
          type="button"
          @click="emit('preview')"
          class="border border-[#8c8f94] dark:border-slate-700 bg-[#f6f7f7] dark:bg-slate-800 hover:bg-[#f0f0f1] dark:hover:bg-slate-700 text-[#2c3338] dark:text-slate-200 px-3 py-1 text-[13px] rounded-[3px] font-normal flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
        >
          <Eye class="w-4 h-4 text-[#50575e]" />
          <span>Preview</span>
        </button>
      </div>

      <!-- Publishing Details -->
      <div class="space-y-3 text-[#50575e] dark:text-slate-400">
        <!-- 1. Status -->
        <div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <FileText class="w-4 h-4 text-[#8c8f94] shrink-0" />
              <span>Status:</span>
              <strong class="text-[#1d2327] dark:text-slate-100 font-semibold">{{ status }}</strong>
            </div>
            <button
              type="button"
              @click="isEditingStatus = !isEditingStatus"
              class="text-[#2271b1] hover:underline cursor-pointer text-[13px]"
            >
              {{ isEditingStatus ? 'Cancel' : 'Edit' }}
            </button>
          </div>

          <!-- Status Editor Drawer -->
          <div v-if="isEditingStatus" class="mt-2 p-2.5 bg-[#f6f7f7] border border-[#dcdcde] rounded-[3px] space-y-2">
            <select
              v-model="tempStatus"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2 py-1 text-[13px] bg-white text-[#2c3338] outline-none focus:border-[#2271b1]"
            >
              <option value="Published">Published</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                @click="handleSaveStatus"
                class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-2.5 py-0.5 text-xs rounded-[3px] cursor-pointer"
              >
                OK
              </button>
              <button
                type="button"
                @click="handleCancelStatus"
                class="text-[#2271b1] hover:underline text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        <!-- 2. Visibility -->
        <div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Eye class="w-4 h-4 text-[#8c8f94] shrink-0" />
              <span>Visibility:</span>
              <strong class="text-[#1d2327] dark:text-slate-100 font-semibold">{{ visibility || 'Public' }}</strong>
            </div>
            <button
              type="button"
              @click="isEditingVisibility = !isEditingVisibility"
              class="text-[#2271b1] hover:underline cursor-pointer text-[13px]"
            >
              {{ isEditingVisibility ? 'Cancel' : 'Edit' }}
            </button>
          </div>

          <!-- Visibility Editor Drawer -->
          <div v-if="isEditingVisibility" class="mt-2 p-2.5 bg-[#f6f7f7] dark:bg-slate-800 border border-[#dcdcde] dark:border-slate-700 rounded-[3px] space-y-2 text-xs">
            <label class="flex items-center gap-2 cursor-pointer text-[#2c3338]">
              <input type="radio" v-model="tempVisibility" value="Public" class="text-[#2271b1]" />
              <span>Public</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer text-[#2c3338]">
              <input type="radio" v-model="tempVisibility" value="Password protected" class="text-[#2271b1]" />
              <span>Password protected</span>
            </label>
            <div v-if="tempVisibility === 'Password protected'" class="pl-5 pt-1">
              <input
                type="text"
                v-model="passwordValue"
                placeholder="Password"
                class="border border-[#8c8f94] rounded-[3px] px-2 py-0.5 text-xs w-full bg-white"
              />
            </div>
            <label class="flex items-center gap-2 cursor-pointer text-[#2c3338]">
              <input type="radio" v-model="tempVisibility" value="Private" class="text-[#2271b1]" />
              <span>Private</span>
            </label>

            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                @click="handleSaveVisibility"
                class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-2.5 py-0.5 text-xs rounded-[3px] cursor-pointer"
              >
                OK
              </button>
              <button
                type="button"
                @click="handleCancelVisibility"
                class="text-[#2271b1] hover:underline text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        <!-- 3. Publish Date -->
        <div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Calendar class="w-4 h-4 text-[#8c8f94] shrink-0" />
              <span>Publish:</span>
              <strong class="text-[#1d2327] dark:text-slate-100 font-semibold">{{ publishDate || '16 September 2026' }}</strong>
            </div>
            <button
              type="button"
              @click="isEditingDate = !isEditingDate"
              class="text-[#2271b1] hover:underline cursor-pointer text-[13px]"
            >
              {{ isEditingDate ? 'Cancel' : 'Edit' }}
            </button>
          </div>

          <!-- Date Editor Drawer -->
          <div v-if="isEditingDate" class="mt-2 p-2.5 bg-[#f6f7f7] dark:bg-slate-800 border border-[#dcdcde] dark:border-slate-700 rounded-[3px] space-y-2 text-xs">
            <input
              type="text"
              v-model="tempDate"
              placeholder="e.g. 16 September 2026"
              class="w-full border border-[#8c8f94] rounded-[3px] px-2 py-1 text-xs bg-white text-[#2c3338]"
            />
            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                @click="handleSaveDate"
                class="bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] px-2.5 py-0.5 text-xs rounded-[3px] cursor-pointer"
              >
                OK
              </button>
              <button
                type="button"
                @click="handleCancelDate"
                class="text-[#2271b1] hover:underline text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Actions: Move to Trash & Update / Publish Button -->
      <div class="pt-3.5 border-t border-[#f0f0f1] dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          @click="emit('delete')"
          class="text-[#b32d2e] hover:underline cursor-pointer text-[13px]"
        >
          Move to trash
        </button>

        <button
          type="button"
          @click="emit('publish')"
          :disabled="isSaving"
          class="bg-[#2271b1] hover:bg-[#135e96] text-white text-[13px] font-medium px-4 py-1.5 rounded-[3px] border border-[#2271b1] shadow-2xs cursor-pointer disabled:opacity-50 transition-colors"
        >
          {{ isSaving ? 'Saving...' : (isEditMode ? 'Update' : 'Publish') }}
        </button>
      </div>
    </div>
  </div>
</template>
