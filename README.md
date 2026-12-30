# Teknoart Makina web sitesi

Panjur kutusu ve lamel kesim makineleri ile ölçüm konveyörleri üreten Teknoart Makina'nın yeni sitesi. Türkçe ve İngilizce.

**Önizleme:** https://kartalruzgarg-beep.github.io/teknoart-makina/

| Dosya | Ne işe yarar |
| --- | --- |
| `build.mjs` | Bütün sayfaların metinleri ve şablonu |
| `site/assets/style.css`, `site/assets/app.js` | Tasarım ve hareketler |
| `site/` | Kendi alan adına yüklenecek hazır site |
| `docs/` | GitHub Pages önizlemesi |

Node.js yeterli, kurulum gerekmez:

```sh
node build.mjs                                                        # site/ klasörünü üretir
node build.mjs https://kartalruzgarg-beep.github.io/teknoart-makina   # docs/ önizlemesini üretir
node serve.mjs                                                        # http://localhost:4173
```
