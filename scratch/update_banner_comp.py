path = 'frontend/website/components/product/ProductTechnicalBanner.vue'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Replace default props and bannerStyle
old_block = """  bgPosition: 'center',
  bgSize: 'cover',
  minHeightClass: 'min-h-[540px] sm:min-h-[620px] md:min-h-[700px] lg:min-h-[760px]',
  overlayClass: '',
  buttonClass: '',
  textMaxWidthClass: 'max-w-[440px] w-full'
})

const emit = defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const instance = getCurrentInstance()
const showTechnicalDrawing = ref(false)

const resolvedBg = computed(() => props.bannerBg || props.bannerBgImage || defaultBannerImage)
const resolvedTechnicalImage = computed(() => props.technicalImage || defaultTechnicalImage)

const bannerStyle = computed(() => ({
  backgroundImage: `url('${resolvedBg.value}')`,
  backgroundColor: '#1e293b',
  backgroundPosition: props.bgPosition || 'center',
  backgroundSize: props.bgSize || 'cover',
  backgroundRepeat: 'no-repeat'
}))"""

new_block = """  bgPosition: '',
  bgSize: 'cover',
  minHeightClass: 'min-h-[540px] sm:min-h-[620px] md:min-h-[700px] lg:min-h-[760px]',
  overlayClass: '',
  buttonClass: '',
  textMaxWidthClass: ''
})

const emit = defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const instance = getCurrentInstance()
const showTechnicalDrawing = ref(false)

const resolvedBg = computed(() => props.bannerBg || props.bannerBgImage || defaultBannerImage)
const resolvedTechnicalImage = computed(() => props.technicalImage || defaultTechnicalImage)

const resolvedBgPosition = computed(() => {
  if (props.bgPosition) {
    return props.bgPosition
  }
  return props.align === 'right' ? 'center left' : 'center right'
})

const bannerStyle = computed(() => ({
  backgroundImage: `url('${resolvedBg.value}')`,
  backgroundColor: '#1e293b',
  backgroundPosition: resolvedBgPosition.value,
  backgroundSize: props.bgSize || 'cover',
  backgroundRepeat: 'no-repeat'
}))"""

content = content.replace(old_block.replace('\r\n', '\n'), new_block.replace('\r\n', '\n'))
content = content.replace(old_block, new_block)

# 2. In template, update textMaxWidthClass
old_tmpl = "textMaxWidthClass || 'max-w-[440px] w-full'"
new_tmpl = "textMaxWidthClass || (align === 'center' ? 'max-w-[540px] w-full' : 'max-w-[340px] sm:max-w-[360px] w-full')"
content = content.replace(old_tmpl, new_tmpl)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated ProductTechnicalBanner.vue successfully!")

