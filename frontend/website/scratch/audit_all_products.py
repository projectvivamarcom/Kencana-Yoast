import os
import re

COMPOSABLES_DIR = r"c:\Kencana-Yoast\frontend\website\composables"

# Exact catalog rules
CATALOG_SPECS = {
    # 1. Ecotrim 1060 (Page 10)
    "useEcotrimProduct.ts": {
        "Lebar Efektif": "1060 mm",
        "Tinggi Gelombang": "25 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 2. Econine 765 (Page 10)
    "useEconineProduct.ts": {
        "Lebar Efektif": "765 mm",
        "Tinggi Gelombang": "15 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 3. Ecospan 750 (Page 11)
    "useEcospanProduct.ts": {
        "Lebar Efektif": "750 mm",
        "Tinggi Gelombang": "25 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 4. KR-9 (680) (Page 12)
    "useKr9Product.ts": {
        "Lebar Efektif": "680 mm",
        "Tinggi Gelombang": "25 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 5. KR-5 (750) (Page 12)
    "useKr5Product.ts": {
        "Lebar Efektif": "750 mm",
        "Tinggi Gelombang": "25 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 6. Gelombang Bulat 800 (Page 13)
    "useGelombangBulatProduct.ts": {
        "Lebar Efektif": "800 mm",
        "Tinggi Gelombang": "18 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 7. KR-12 (930) (Page 13)
    "useKr12Product.ts": {
        "Lebar Efektif": "930 mm",
        "Tinggi Gelombang": "25 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 8. Ecosnap 445 (Page 14)
    "useEcosnapProduct.ts": {
        "Lebar Efektif": "445 mm",
        "Tinggi Gelombang": "40 mm",
        "Ketebalan": "0.35 - 0.50 mm",
    },
    # 9. Trimlock 760 (Page 14)
    "useTrimlockProduct.ts": {
        "Lebar Efektif": "760 mm",
        "Tinggi Gelombang": "30 mm",
        "Ketebalan": "0.25 - 0.50 mm",
    },
    # 10. Ecoclip (Page 15)
    "useEcoclipProduct.ts": {
        "Ketebalan": "0.30 - 0.50 mm",
        "Tinggi Gelombang": "37 mm",
    },
    # 11. Lengkung Flora (Page 16)
    "useLengkungFloraProduct.ts": {
        "Lebar": "750 mm",
        "Ketebalan": "0.25 - 0.35 mm",
    },
    "useAtapLengkungProduct.ts": {
        "Ketebalan": "0.25 - 0.35 mm",
    },
    # 12. Genteng Klasik (Page 21)
    "useGentengKlasikProduct.ts": {
        "Lebar Efektif": "800 mm",
        "Tinggi Gelombang": "25 mm",
        "Ketebalan": "0.25 - 0.40 mm",
    },
    # 13. Genteng Tora-Tora (Page 21)
    "useGentengToraToraProduct.ts": {
        "Lebar Efektif": "800 mm",
        "Tinggi Gelombang": "15 mm",
        "Ketebalan": "0.25 - 0.40 mm",
    },
    # 14. Genteng Cakra (Page 21)
    "useGentengCakraProduct.ts": {
        "Lebar Efektif": "800 mm",
        "Tinggi Gelombang": "20 mm",
        "Ketebalan": "0.25 - 0.40 mm",
    },
    # 15. Genteng Rocky (Page 22)
    "useGentengRockyProduct.ts": {
        "Lebar Efektif": "800 mm",
        "Ketebalan": "0.25 - 0.40 mm",
    },
    # 16. Nok (Pages 23-24)
    "useNokAtapLengkungProduct.ts": {
        "Lebar Profil": "520 mm",
        "Ketebalan": "0.25 - 0.35 mm",
    },
    "useNokSpcProduct.ts": {
        "Lebar Profil": "385 mm",
        "Tinggi Profil": "105 mm",
        "Ketebalan": "0.25 - 0.35 mm",
    },
    "useNokCroppingProduct.ts": {
        "Lebar Profil": "385 mm",
        "Tinggi Profil": "105 mm",
        "Ketebalan": "0.25 - 0.35 mm",
    },
    "useNokAtapStandartProduct.ts": {
        "Lebar Profil": "350 mm",
        "Tinggi Profil": "120 mm",
        "Ketebalan": "0.25 - 0.35 mm",
    },
    "useNokBulatProduct.ts": {
        "Lebar Profil": "210 mm",
        "Tinggi Profil": "90 mm",
        "Ketebalan": "0.25 - 0.40 mm",
    },
    "useNokGentengProduct.ts": {
        "Lebar Profil": "230 mm",
        "Ketebalan": "0.25 - 0.40 mm",
    },
    # 17. Ecodeck (Page 28)
    "useEcodeckProduct.ts": {
        "Lebar Efektif": "1000 mm",
        "Tinggi": "45 mm",
        "Ketebalan": "0.60 - 1.00 mm",
    },
    # 18. Ecodeck NT (Page 28)
    "useEcodeckNtProduct.ts": {
        "Lebar Efektif": "1000 mm",
        "Tinggi": "45 mm",
        "Ketebalan": "0.75 - 1.00 mm",
    },
    # 19. KF 620 (Page 28)
    "useKf620Product.ts": {
        "Lebar Efektif": "620 mm",
        "Tinggi Gelombang": "55 mm",
        "Ketebalan": "0.75 mm",
    },
    # 20. End Stop (Page 29)
    "useEndStopProduct.ts": {
        "Ketebalan": "0.40 - 0.60 mm",
        "Panjang": "4 m",
    },
    # 21. Wire Mesh (Page 30)
    "useWireMeshProduct.ts": {
        "Diameter": "4 | 5 | 6 | 7 | 9 | 11 mm",
    },
    # 22. Kanal C (Page 32)
    "useKanalCProduct.ts": {
        "Panjang": "6 m",
        "Ketebalan": "0.45 - 1.00 mm",
    },
    # 23. Reng Asimetris (Page 32)
    "useRengProduct.ts": {
        "Panjang": "6 m",
        "Ketebalan": "0.35 - 0.50 mm",
    },
    # 24. Hollow Plafon (Page 34)
    "useHollowPlafonProduct.ts": {
        "Panjang": "4 m",
        "Ketebalan": "0.25 - 0.60 mm",
    },
    # 25. Furing System (Page 35)
    "useFuringProduct.ts": {
        "Ketebalan": "0.35 - 0.60 mm",
    },
    # 26. Shadow Line (Page 36)
    "useShadowLineProduct.ts": {
        "Panjang": "3 m",
        "Ketebalan": "0.35 - 0.50 mm",
    },
    # 27. Wall Angle (Page 36)
    "useWallAngleProduct.ts": {
        "Ukuran Profil": "20 × 20 mm",
        "Panjang": "3 m",
        "Ketebalan": "0.30 - 0.55 mm",
    },
    # 28. U Runner (Page 37)
    "useURunnerProduct.ts": {
        "Tinggi Profil": "75 mm",
        "Lebar": "31 mm",
        "Panjang": "3 m",
        "Ketebalan": "0.35 - 0.50 mm",
    },
    # 29. Metal Stud (Page 37)
    "useMetalStudProduct.ts": {
        "Tinggi Profil": "73 mm",
        "Lebar": "26 mm",
        "Panjang": "3 m",
        "Ketebalan": "0.35 - 0.50 mm",
    },
    # 30. Kanalum (Page 38)
    "useKanalumProduct.ts": {
        "Panjang": "6 m",
        "Ketebalan": "1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm",
    },
    # 31. CNP Baja Hitam (Page 38)
    "useCnpBajaHitamProduct.ts": {
        "Ketebalan": "1.75 | 1.80 | 2.00 | 2.20 | 2.25 | 2.30 | 2.50 mm",
    },
    # 32. Pipa Hollow Galvanis (Page 39)
    "usePipaGalvanisProduct.ts": {
        "Panjang": "6 m",
        "Ketebalan": "0.60 - 2.30 mm",
    },
    # 33. Ceiling 3D (Page 44)
    "useCeilingProduct.ts": {
        "Lebar Efektif": "210 mm",
        "Tinggi Gelombang": "10 mm",
        "Ketebalan": "0.30 - 0.55 mm",
    },
    # 34. Para-Para (Page 45)
    "useParaParaProduct.ts": {
        "Tinggi Profil": "30 mm",
        "Tinggi Sayap": "54 mm | 79 mm",
        "Ketebalan": "0.35 - 0.55 mm",
    },
    # 35. Spring Clip (Page 48)
    "useGreenhouseProduct.ts": {
        "Lebar": "30",
        "Tinggi": "11",
        "Ketebalan": "0.35 - 0.50",
    },
    # 36. Pintu Ruangan (Page 50)
    "usePintuRuanganProduct.ts": {
        "Dimensi": "90 × 210 cm",
        "Ketebalan": "0.55 mm",
    },
    # 37. Pintu Kamar Mandi (Page 51)
    "usePintuKMProduct.ts": {
        "Dimensi": "70 × 200 cm",
        "Ketebalan": "0.35 mm",
    },
    # 38. Airclad (Page 53)
    "useAircladProduct.ts": {
        "Lebar Efektif": "905 mm",
        "Tinggi Gelombang": "40 mm",
        "Ketebalan": "0.30 - 0.60 mm",
    },
    # 39. Turbin Ventilator (Page 55)
    "useTurbinVentilatorProduct.ts": {
        "Tinggi Total": "80 cm",
    },
    # 40. Talang System (Page 57)
    "useTalangProduct.ts": {
        "Lebar Efektif": "90 mm",
        "Tinggi Profil": "83 mm",
        "Ketebalan": "0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm",
    },
    # 41. Louvre (Page 59)
    "useLouvreProduct.ts": {
        "Lebar": "150 cm",
        "Tinggi": "250 cm",
        "Ketebalan": "0.35 - 0.50 mm",
    },
}

def inspect_all():
    print("=== INSPECTING COMPOSABLES AGAINST 2026 CATALOG ===")
    all_ok = True
    for fname, reqs in CATALOG_SPECS.items():
        fpath = os.path.join(COMPOSABLES_DIR, fname)
        if not os.path.exists(fpath):
            print(f"[MISSING FILE] {fname}")
            all_ok = False
            continue
        with open(fpath, "r", encoding="utf-8") as f:
            content = f.read()

        issues = []
        for prop, expected in reqs.items():
            clean_expected = expected.replace(" – ", " - ").replace("–", "-").lower()
            clean_content = content.replace(" – ", " - ").replace("–", "-").lower()
            if clean_expected not in clean_content:
                issues.append(f"{prop}: expected '{expected}'")

        if issues:
            all_ok = False
            print(f"[DISCREPANCY] {fname}:")
            for iss in issues:
                print(f"   - {iss}")
        else:
            print(f"[OK] {fname}")
    
    if all_ok:
        print("\n>>> ALL PRODUCT COMPOSABLES 100% VERIFIED WITH 2026 CATALOG! <<<")

if __name__ == "__main__":
    inspect_all()
