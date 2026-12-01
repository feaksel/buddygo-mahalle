# buddygo.co — "Mahalle" konsepti

İkinci konsept: **gündüz, harita odaklı, editoryal.**
`buddygo-site` (gece / scroll = yürüyüş) konseptinden bağımsız ayrı bir site.

**Fikir:** sayfa bir mahalle haritası gibi davranır. Beş hizmetin her biri haritadaki bir
binada duran turuncu bir iğne. Hizmet satırına gelince iğne büyüyüp ışıyor, satırdan iğneye
kesikli bir çizgi uzanıyor ve iğnenin üstünde hizmet adı + mesafe etiketi açılıyor.

## Stack
- **Three.js** — izometrik, gün ışığı, tamamen prosedürel mahalle (bina, ağaç, yol, iğne, maskot)
- **GSAP ScrollTrigger** — scroll → kamera yörüngesi, bölüm açılışları
- **Lenis** — yumuşak kaydırma
- **Fraunces + Inter** — serif display / sans gövde

## Komutlar
```bash
npm install
npm run dev      # http://127.0.0.1:5174
npm run build    # dist/
npm run preview  # dist'i 4174'te servis eder
```

## QA
- 1440×900 ve 390×844'te ölçüldü: 61 FPS, 0 konsol hatası, yatay taşma 0
- Mobilde 5 iğnenin 3'ü kadrajda (portre kamera mesafesi)
