with open('frontend/website/composables/useRoofingGentengProducts.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Update genteng-cakra
old_cakra = """        id: 'genteng-cakra',
        name: isEn ? 'Cakra Metal Tile' : 'Genteng Cakra',
        modelTag: 'Textured Granule',
        category: 'pasir',
        categoryLabel: isEn ? 'Sand-Coated Metal Tile' : 'Genteng Metal Pasir',
        image: '/assets/roofing-walling/genteng/genteng-cakra.png',
        href: '/detail-produk-roofing-wailing-genteng-genteng-cakra',
        description: isEn
          ? 'Natural stone-coated metal tile with elegant symmetrical curves. Superbly dampens rain noise and solar heat.'
          : 'Genteng metal berlapis batuan pasir alami (stone coated) dengan profil lekuk simetris elegan. Meredam suara rintik hujan dan panas matahari secara superior.',
        specs: [
          isEn ? 'Effective Width: 800 mm' : 'Lebar Efektif: 800 mm',
          isEn ? 'Wave Height: 20 mm' : 'Tinggi Gelombang: 20 mm',
          isEn ? 'Dimensions: 385x800 | 770x800 mm' : 'Ukuran: 385x800 | 770x800 mm',
          isEn ? 'Thickness: 0.25 - 0.40 mm' : 'Ketebalan: 0.25 - 0.40 mm'
        ]"""

new_cakra = """        id: 'genteng-cakra',
        name: isEn ? 'Cakra Metal Tile' : 'Genteng Cakra',
        modelTag: isEn ? 'Multi-Wave' : 'Multi Gelombang',
        category: 'polos',
        categoryLabel: isEn ? 'Classic / Plain Metal Tile' : 'Genteng Metal Klasik / Polos',
        image: '/assets/roofing-walling/genteng/genteng-cakra.png',
        href: '/detail-produk-roofing-wailing-genteng-genteng-cakra',
        description: isEn
          ? 'Color-coated high-capacity metal tile with symmetrical multi-wave curves. Effectively drains rainwater and minimizes leak risks.'
          : 'Genteng metal berpenampilan mengkilap (color coated) dengan profil multi-gelombang simetris. Mampu menampung debit air hujan deras lebih optimal dan meminimalkan risiko kebocoran.',
        specs: [
          isEn ? 'Effective Width: 800 mm' : 'Lebar Efektif: 800 mm',
          isEn ? 'Wave Height: 20 mm' : 'Tinggi Gelombang: 20 mm',
          isEn ? 'Dimensions: 385x800 / 770x800 mm' : 'Ukuran: 385x800 / 770x800 mm',
          isEn ? 'Thickness: 0.25 - 0.40 mm' : 'Ketebalan: 0.25 - 0.40 mm'
        ]"""

content = content.replace(
    "isEn ? 'Dimensions: 385x800 | 770x800 mm' : 'Ukuran: 385x800 | 770x800 mm'",
    "isEn ? 'Dimensions: 385x800 / 770x800 mm' : 'Ukuran: 385x800 / 770x800 mm'"
)

# Also update genteng-toratora to category 'polos'
old_toratora = """        id: 'genteng-toratora',
        name: isEn ? 'Tora-Tora Metal Tile' : 'Genteng Tora-Tora',
        modelTag: 'Modern Interlock',
        category: 'pasir',
        categoryLabel: isEn ? 'Sand-Coated Metal Tile' : 'Genteng Metal Pasir',"""

new_toratora = """        id: 'genteng-toratora',
        name: isEn ? 'Tora-Tora Metal Tile' : 'Genteng Tora-Tora',
        modelTag: 'Modern Interlock',
        category: 'polos',
        categoryLabel: isEn ? 'Classic / Plain Metal Tile' : 'Genteng Metal Klasik / Polos',"""

content = content.replace(old_toratora, new_toratora)
content = content.replace(old_cakra, new_cakra)

with open('frontend/website/composables/useRoofingGentengProducts.ts', 'w', encoding='utf-8', newline='\r\n') as f:
    f.write(content)

print('useRoofingGentengProducts.ts updated successfully!')

