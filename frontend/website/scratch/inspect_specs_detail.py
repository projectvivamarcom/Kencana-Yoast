import os
import re

COMPOSABLES_DIR = r"c:\Kencana-Yoast\frontend\website\composables"

files_to_check = [
    "useEcosnapProduct.ts",
    "useTrimlockProduct.ts",
    "useEcoclipProduct.ts",
    "useLengkungFloraProduct.ts",
    "useAtapLengkungProduct.ts",
    "useGentengKlasikProduct.ts",
    "useGentengToraToraProduct.ts",
    "useGentengCakraProduct.ts",
    "useGentengRockyProduct.ts",
    "useNokAtapLengkungProduct.ts",
    "useNokCroppingProduct.ts",
    "useNokBulatProduct.ts",
    "useNokGentengProduct.ts",
    "useKf620Product.ts",
    "useEndStopProduct.ts",
    "useWireMeshProduct.ts",
    "useKanalCProduct.ts",
    "useRengProduct.ts",
    "useFuringProduct.ts",
    "useShadowLineProduct.ts",
    "useWallAngleProduct.ts",
    "useURunnerProduct.ts",
    "useMetalStudProduct.ts",
    "useCnpBajaHitamProduct.ts",
    "usePipaGalvanisProduct.ts",
    "useParaParaProduct.ts",
    "useGreenhouseProduct.ts",
    "useLouvreProduct.ts",
]

for fname in files_to_check:
    fpath = os.path.join(COMPOSABLES_DIR, fname)
    if not os.path.exists(fpath):
        continue
    with open(fpath, "r", encoding="utf-8") as f:
        content = f.read()
    
    print(f"\n=================== {fname} ===================")
    # Print keyMetrics, specDetails, compactSpecs or coreSpecs if present
    for match in re.finditer(r"(keyMetrics|specDetails|compactSpecs|specs)\s*[:=]\s*(?:Roofing\w*\[\]\s*=\s*)?(\[[\s\S]*?\];)", content):
        name = match.group(1)
        body = match.group(2)
        # print first 500 chars of body
        print(f"--- {name} ---")
        print(body[:600] + ("..." if len(body) > 600 else ""))
