with open('frontend/website/components/product/greenhouse/GreenhouseProductPage.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target = """    <GreenhouseTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :technical-image="productData.technicalDrawingImage"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

replacement = """    <GreenhouseTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :technical-image="productData.technicalDrawingImage"
      vertical-position="bottom"
      text-max-width-class="max-w-[420px] sm:max-w-[460px]"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

c_norm = c.replace('\r\n', '\n')
target_norm = target.replace('\r\n', '\n')
replacement_norm = replacement.replace('\r\n', '\n')

assert target_norm in c_norm, "Target not found in GreenhouseProductPage.vue"
c_norm = c_norm.replace(target_norm, replacement_norm)

with open('frontend/website/components/product/greenhouse/GreenhouseProductPage.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)

print("Updated GreenhouseProductPage.vue successfully")

