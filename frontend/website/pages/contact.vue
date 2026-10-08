<script setup lang="ts">
import { ref, computed } from 'vue'
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'

const { t, locale } = useI18n()
useHeroScroll('#contact-content')

const form = ref({
  name: '',
  phone: '',
  email: '',
  subject: '',
  message: ''
})

const isSubmitted = ref(false)

const handleSubmit = () => {
  if (!form.value.name || !form.value.phone) {
    alert(t('contact.alert_fill'))
    return
  }
  isSubmitted.value = true
}

useHead({
  title: computed(() => t('contact.title')),
  meta: [
    { 
      name: 'description', 
      content: computed(() => locale.value === 'en'
        ? 'Official contact of PT Kencana Maju Bersama. Customer service, lightweight steel structural consulting, and national project inquiries.'
        : 'Kontak resmi PT Kencana Maju Bersama. Layanan pelanggan, konsultasi struktur baja ringan, dan pemesanan proyek nasional.'
      )
    },
    { property: 'og:title', content: computed(() => t('contact.title')) },
    { property: 'og:description', content: computed(() => t('contact.subtitle')) }
  ]
})
</script>

<template>
  <div class="space-y-12 pb-20">
    <!-- Header Banner -->
    <section class="relative w-full h-[100dvh] min-h-[580px] bg-neutral-900 overflow-hidden group/hero animate-hero-down flex flex-col justify-center text-white">
      <img 
        src="/assets/img/header-photo2.webp" 
        :alt="locale === 'en' ? 'Contact Kencana' : 'Hubungi Kencana'" 
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-700 ease-out"
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 pt-20 sm:pt-24 pb-16 animate-hero-content-down">
        <span class="text-xs uppercase tracking-widest font-extrabold text-red-500">{{ locale === 'en' ? 'Contact' : 'Hubungi' }} <strong class="font-extrabold text-white">KENCANA</strong></span>
        <h1 class="text-4xl sm:text-6xl lg:text-7xl font-normal tracking-normal leading-[1.2] text-white drop-shadow-sm">
          {{ t('contact.heading') }}
        </h1>
        <p class="text-sm sm:text-base md:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed drop-shadow">
          {{ t('contact.subtitle') }}
        </p>
      </div>
    </section>

    <!-- Main Content: Form + Office Info -->
    <section id="contact-content" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        <!-- Contact Information (Left) -->
        <div class="lg:col-span-5 space-y-6">
          <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Head Office' : 'Kantor Pusat' }} <strong class="font-bold">KENCANA</strong></h2>
            
            <div class="space-y-4 text-xs sm:text-sm text-slate-600">
              <div class="flex items-start space-x-3">
                <MapPin class="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <div class="font-bold text-slate-800">{{ t('contact.address_label') }}</div>
                  <p class="mt-0.5 leading-relaxed">
                    {{ t('contact.address_val') }}
                  </p>
                </div>
              </div>

              <div class="flex items-start space-x-3">
                <Phone class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div class="font-bold text-slate-800">{{ t('contact.hotline_label') }}</div>
                  <p class="mt-0.5 font-medium">{{ t('contact.hotline_val') }}</p>
                </div>
              </div>

              <div class="flex items-start space-x-3">
                <Mail class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div class="font-bold text-slate-800">{{ t('contact.email_label_card') }}</div>
                  <p class="mt-0.5 font-mono break-all">info@kencana.id / sales@kencana.id</p>
                </div>
              </div>

              <div class="flex items-start space-x-3">
                <Clock class="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <div class="font-bold text-slate-800">{{ t('contact.hours_label') }}</div>
                  <p class="mt-0.5">{{ t('contact.hours_val_mon_fri') }}<br />{{ t('contact.hours_val_sat') }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Contact Form (Right) -->
        <div class="lg:col-span-7">
          <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 class="text-lg font-bold text-slate-900">{{ t('contact.form_heading') }}</h2>

            <div v-if="isSubmitted" class="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
              <CheckCircle2 class="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 class="text-sm font-bold text-emerald-800">{{ t('contact.thank_you_title') }}</h3>
              <p class="text-xs text-emerald-700">{{ t('contact.thank_you_desc') }}</p>
              <button @click="isSubmitted = false" class="text-xs text-red-600 hover:text-red-700 underline font-semibold mt-2 inline-block">
                {{ t('contact.send_another') }}
              </button>
            </div>

            <form v-else @submit.prevent="handleSubmit" class="space-y-4 text-xs sm:text-sm">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="font-semibold text-slate-700">{{ t('contact.name_label') }} *</label>
                  <input 
                    type="text" 
                    v-model="form.name"
                    required
                    :placeholder="t('contact.name_placeholder')" 
                    class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 text-sm"
                  />
                </div>
                <div class="space-y-1">
                  <label class="font-semibold text-slate-700">{{ t('contact.phone_label') }} *</label>
                  <input 
                    type="tel" 
                    v-model="form.phone"
                    required
                    :placeholder="t('contact.phone_placeholder')" 
                    class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 text-sm"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="font-semibold text-slate-700">{{ t('contact.email_label') }}</label>
                  <input 
                    type="email" 
                    v-model="form.email"
                    :placeholder="t('contact.email_placeholder')" 
                    class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 text-sm"
                  />
                </div>
                <div class="space-y-1">
                  <label class="font-semibold text-slate-700">{{ t('contact.topic_label') }}</label>
                  <select 
                    v-model="form.subject"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 bg-white text-sm"
                  >
                    <option value="">-- {{ t('contact.topic_label') }} --</option>
                    <option :value="t('contact.topic_1')">{{ t('contact.topic_1') }}</option>
                    <option :value="t('contact.topic_2')">{{ t('contact.topic_2') }}</option>
                    <option :value="t('contact.topic_3')">{{ t('contact.topic_3') }}</option>
                    <option :value="t('contact.topic_4')">{{ t('contact.topic_4') }}</option>
                    <option :value="t('contact.topic_5')">{{ t('contact.topic_5') }}</option>
                  </select>
                </div>
              </div>

              <div class="space-y-1">
                <label class="font-semibold text-slate-700">{{ t('contact.message_label') }}</label>
                <textarea 
                  v-model="form.message"
                  rows="4" 
                  :placeholder="t('contact.message_placeholder')" 
                  class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 text-sm"
                ></textarea>
              </div>

              <button 
                type="submit" 
                class="w-full min-h-[44px] py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl shadow-sm flex items-center justify-center space-x-2 transition-all"
              >
                <Send class="w-4 h-4" />
                <span>{{ t('contact.submit_btn') }}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
