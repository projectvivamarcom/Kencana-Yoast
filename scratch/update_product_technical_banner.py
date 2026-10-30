with open('frontend/website/components/product/ProductTechnicalBanner.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target1 = """const resolvedBgPosition = computed(() => {
  if (props.bgPosition) {
    return props.bgPosition
  }
  return props.align === 'right' ? 'center left' : 'center right'
})"""

replace1 = """const resolvedBgPosition = computed(() => {
  if (props.bgPosition && props.bgPosition !== 'center') {
    return props.bgPosition
  }
  if (props.align === 'center') {
    return 'center'
  }
  return props.align === 'right' ? 'center left' : 'center right'
})"""

target2 = "textMaxWidthClass || (align === 'center' ? 'max-w-[540px] w-full' : 'max-w-[340px] sm:max-w-[360px] w-full')"
replace2 = "textMaxWidthClass || (align === 'center' ? 'max-w-[540px] w-full' : 'max-w-[320px] sm:max-w-[340px] w-full')"

# normalize newlines for matching
c_norm = c.replace('\r\n', '\n')
target1_norm = target1.replace('\r\n', '\n')
replace1_norm = replace1.replace('\r\n', '\n')

assert target1_norm in c_norm, "target1 not found in normalized content"
assert target2 in c_norm, "target2 not found in normalized content"

c_norm = c_norm.replace(target1_norm, replace1_norm).replace(target2, replace2)

with open('frontend/website/components/product/ProductTechnicalBanner.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)
print("Updated ProductTechnicalBanner.vue successfully")

