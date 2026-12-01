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

## Görsel şov katmanı (v2)
- **Poly Haven HDRI** — `belfast_sunset_puresky_1k.hdr` (CC0, polyhaven.com). Gerçek gökyüzü ışığı
  ve yansımalar; arka plan krem kalıyor.
- **pmndrs/postprocessing** — Bloom + Vignette + ACES tone mapping + SMAA, HalfFloat buffer.
- **Sinematik giriş** — kamera 2,4 sn'de uzaktan yerleşiyor (smoothstep).
- **Atmosferik toz** — 320 parçacık, sürüklenme.
- **Pin etkileşimi** — HDR glow sprite (additive) hover'da bloom'a giriyor; pin rengi
  `PIN_BASE → PIN_HOT` arasında lerp; temas gölgesi yayılıyor.
- Düz renk pinler (`MeshBasicMaterial`): güçlü güneş + HDRI altında lit malzeme doygunluğunu
  kaybediyordu, ölçülerek düzeltildi.
