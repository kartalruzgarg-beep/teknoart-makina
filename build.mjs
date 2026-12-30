// Generates every page of the site into ./site. Run: node build.mjs
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// "node build.mjs" builds ./site for the company's own domain.
// "node build.mjs <address>" builds ./docs for that address instead: a preview search engines are told to skip.
const PREVIEW = process.argv[2]?.replace(/\/$/, '');
const ORIGIN = PREVIEW ?? 'https://www.teknoartmakina.com';
const OUT = PREVIEW ? 'docs' : 'site';
const BASE = new URL(ORIGIN).pathname.replace(/\/$/, '');
const TEL = '+902125446490';
const MAIL = 'info@teknoartmakina.com';
const LOGO = 'M231 33H327M279 33V189M475 33H388V189H475M388 111H442M536 33V189M620 33L556 111L620 189M682 189V33L769 189V33M917 128V77A43.5 43.5 0 0 0 830 77V145A44 44 0 0 0 874 189H964L1026 33H1074V189M1135 33H1181A37.5 37.5 0 0 1 1181 108H1155L1214 189M1274 33H1369M1321 33V189';

const URLS = {
  home: ['/', '/en/'],
  about: ['/hakkimizda/', '/about-us/'],
  products: ['/urunler/', '/en/products/'],
  manuel: ['/manuel-kesimli-panjur-kutu-ve-lamel-kesim-makinasi.html', '/manual-cutting-roller-shutter-box-and-lamella-cutting-machine.html'],
  otomatik: ['/otomatik-kesimli-panjur-kutu-ve-lamel-kesim-makinasi.html', '/automatic-cutting-shutter-box-and-lamella-cutting-machine.html'],
  manuelKonveyor: ['/manuel-konveyor.html', '/manuel-conveyor.html'],
  servoKonveyor: ['/otomatik-servo-sistemli-konveyor.html', '/automatic-servo-system-conveyor.html'],
  contact: ['/iletisim/', '/contact-us/'],
};

// Presets as they appear on the servo conveyor's own touch screen
const PRESETS = [650, 1200, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 6000];

const logo = `<svg viewBox="208 10 1184 202" role="img" aria-label="Teknoart"><path d="${LOGO}" fill="none" stroke="currentColor" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arrow = '<svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14H24M16 6l8 8-8 8"/></svg>';

const img = (name, w, h, alt, extra = 'loading="lazy"') => `<img src="/assets/img/${name}.webp" width="${w}" height="${h}" alt="${alt}" ${extra}>`;

function kit(L) {
  const i = L === 'tr' ? 0 : 1;
  const t = (tr, en) => (i ? en : tr);
  const url = (id) => URLS[id][i];
  const tel = t('0212 544 64 90', '+90 212 544 64 90');
  const quoteUrl = (query = '') => `${url('contact')}${query}#${t('teklif', 'quote')}`;

  const actions = (query) => `<div class="actions"><a class="btn" href="${quoteUrl(query)}">${t('Teklif isteyin', 'Request a quote')}</a><a class="link hero-tel" href="tel:${TEL}">${tel}</a></div>`;

  const machine = {
    manuel: (extra) => img('makine-manuel', 1200, 1525, t('Teknoart manuel panjur kutusu ve lamel kesim makinesi, kırmızı kavisli gövde ve makaralı konveyör', 'Teknoart manual shutter box and slat cutting machine with its red arched guard and roller conveyor'), extra),
    otomatik: (extra) => img('makine-otomatik', 1200, 1392, t('Teknoart otomatik panjur kutusu ve lamel kesim makinesi, kapalı beyaz kabin ve kumanda panosu', 'Teknoart automatic shutter box and slat cutting machine with enclosed white cabin and control cabinet'), extra),
  };

  const video = (id, poster, w, h, label) => `<a class="video" href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" aria-label="${label}">${img(poster, w, h, '')}<span class="video-play"><svg viewBox="0 0 14 16" aria-hidden="true"><path d="M0 0l14 8L0 16z" fill="currentColor"/></svg>${t('Videoyu oynat', 'Play video')}</span></a>`;

  const choice = (id, name, line) => `<a href="${url(id)}"><span><b>${name}</b><span>${line}</span></span>${arrow}</a>`;
  const machineChoices = () => `<div class="choices">${choice('manuel', t('Manuel kesimli', 'Manual cutting'), t('Düşük yatırımla başlamak isteyen atölyeye', 'For workshops starting with a small investment'))}${choice('otomatik', t('Otomatik kesimli', 'Automatic cutting'), t('Pnömatik, büyük ölçekli üretime', 'Pneumatic, for large-scale production'))}</div>`;
  const conveyorChoices = () => `<div class="choices">${choice('manuelKonveyor', t('Manuel konveyör', 'Manual conveyor'), t('Dayamayı elle çeker, frenle sabitlersiniz', 'Pull the stop by hand and lock it with the brake'))}${choice('servoKonveyor', t('Otomatik servo konveyör', 'Automatic servo conveyor'), t('Ölçüyü ekrandan seçersiniz, dayama kendi gider', 'Pick the length on screen, the stop drives itself there'))}</div>`;

  const scale = () => `<div class="scale" role="group" aria-label="${t('Ölçekli kesim kapasitesi', 'Cutting capacity drawn to scale')}">
<figure><span class="shape shape--blade" aria-hidden="true"></span><figcaption><b>600 mm</b>${t('bıçak çapı', 'blade diameter')}</figcaption></figure>
<figure><span class="shape shape--box" aria-hidden="true"></span><figcaption><b>400 × 400 mm</b>${t('panjur kutusu', 'shutter box')}</figcaption></figure>
<figure><span class="shape shape--slat" aria-hidden="true"></span><figcaption><b>400 × 150 mm</b>${t('lamel paketi', 'slat pack')}</figcaption></figure>
</div>`;

  const rail = (kind) => `<div class="rail" data-rail="${kind}" style="--mm: 2500">
<span class="rail-len" aria-hidden="true"><small>mm</small></span><output class="visually-hidden">2500 mm</output>
<div class="rail-track">${kind === 'manuel' ? `<input type="range" min="0" max="6000" step="10" value="2500" aria-label="${t('Dayamanın yeri, milimetre', 'Stop position in millimetres')}">` : ''}<div class="rail-bar"></div><div class="rail-stop"></div></div>
<ol class="rail-scale" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((m) => `<li>${m} m</li>`).join('')}</ol>
${kind === 'servo'
    ? `<div class="presets" role="group" aria-label="${t('Hazır ölçüler, milimetre', 'Preset lengths in millimetres')}">${PRESETS.map((mm) => `<button type="button" data-mm="${mm}" aria-pressed="${mm === 2500}">${mm}</button>`).join('')}</div><p class="rail-note">${t('Düğmelerdeki ölçüler, servo konveyörün kendi ekranındaki hazır ölçülerdir.', 'These lengths are the presets on the servo conveyor’s own screen.')}</p>`
    : `<p class="rail-note">${t('Kırmızı dayamayı tutup çekin.', 'Grab the red stop and pull it.')}</p>`}
</div>`;

  const table = (rows) => `<table class="specs"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;

  const cap = {
    box: [t('Kutu kesimi', 'Box capacity'), t('400 × 400 mm (L kutu)', '400 × 400 mm (L box)')],
    slat: [t('Lamel kesimi', 'Slat capacity'), '400 × 150 mm'],
    blade: [t('Bıçak çapı', 'Blade diameter'), '600 mm'],
  };

  return { L, i, t, url, tel, quoteUrl, actions, machine, video, machineChoices, conveyorChoices, scale, rail, table, cap };
}

const pages = {
  home: {
    title: (t) => t('Teknoart Makina | Panjur Kutu ve Lamel Kesim Makinası, Konveyör', 'Teknoart Makina | Shutter Box and Slat Cutting Machines, Conveyors'),
    desc: (t) => t('Alüminyum panjur kutusu ve lamel kesim makineleri, manuel ve servo ölçüm konveyörleri. 2000’den beri kendi tasarımımızla İstanbul’da.', 'Aluminium roller shutter box and slat cutting machines with manual and servo measuring conveyors. Our own design since 2000, from Istanbul.'),
    body: (k) => { const { t } = k; return `
<section class="hero on-red">
<div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text">
<h1>${t('Panjur kutusunu ve lameli tek tezgâhta kesin.', 'Cut shutter boxes and slats on one machine.')}</h1>
<p class="lead">${t('2000’den beri panjur imalatçıları için kesim makinesi ve ölçüm konveyörü üretiyoruz.', 'We have built cutting machines and measuring conveyors for shutter makers since 2000.')}</p>
${k.actions('')}
</div></div>
${k.machine.manuel('class="hero-machine" fetchpriority="high" style="view-transition-name: m-manuel"')}
</section>

<section class="section" id="${t('hakkimizda', 'about')}"><div class="container about">
<h2>${t('Makineyi çizen de üreten de biziz.', 'We draw the machine and we build it.')}</h2>
<div class="about-text">
<p class="lead">${t('Teknoart 2000 yılında panjur sektörüne girdi. O günden beri kesim makinelerini kendi tasarımıyla üretiyor. Bu makineler bugün dünyanın birçok ülkesinde, küçük atölyede de büyük fabrikada da çalışıyor.', 'Teknoart entered the shutter industry in 2000 and has built cutting machines to its own design ever since. Today they run in many countries, in small workshops and in large factories.')}</p>
<p>${t('İmalat ilkemiz kısa: kalite ayrıntıda gizlidir.', 'Our rule in the workshop is short: quality hides in the details.')}</p>
<a class="link" href="${k.url('about')}">${t('Teknoart’ı tanıyın', 'Get to know Teknoart')}</a>
</div>
<figure class="about-tall">${img('atolye-otomatik', 600, 800, t('Otomatik kesim makinesi atölyede, yanında makaralı konveyör', 'Automatic cutting machine in the workshop beside its roller conveyor'), 'class="arc" loading="lazy"')}</figure>
<figure class="about-wide">${img('kesim-lamel', 800, 600, t('600 mm bıçak, baskı altındaki lamel paketini keserken', 'The 600 mm blade coming down on a clamped pack of slats'))}<figcaption>${t('Sarı baskı lamel paketini tutar, bıçak paketin üstüne iner.', 'The yellow clamp holds the slat pack as the blade comes down on it.')}</figcaption></figure>
</div></section>

<section aria-labelledby="iki"><h2 class="visually-hidden" id="iki">${t('Ürünler', 'Products')}</h2><div class="doors">
<div class="door door--steel"><h3>${t('Panjur kutusu ve lamel kesim makineleri', 'Shutter box and slat cutting machines')}</h3><div class="door-pic">${k.machine.otomatik('loading="lazy"')}</div>${k.machineChoices()}</div>
<div class="door door--night on-night"><h3>${t('Ölçüyü veren konveyörler', 'Conveyors that set the length')}</h3><div class="door-pic">${img('ekran', 1280, 720, t('Servo konveyörün dokunmatik ekranı, üzerinde hazır ölçüler', 'Touch screen of the servo conveyor showing preset lengths'))}</div>${k.conveyorChoices()}</div>
</div></section>

<section class="section"><div class="container watch">
<div><h2>${t('Çalışırken görün.', 'See it running.')}</h2><p>${t('Otomatik makinede baskı iner, bıçak keser, kalkar. Gerisi konveyörün işi.', 'On the automatic machine the clamp drops, the blade cuts and lifts. The conveyor does the rest.')}</p></div>
${k.video('PuboArtCz-A', 'sikma', 1280, 720, t('Video: otomatik kesim makinesi çalışırken', 'Video: the automatic cutting machine at work'))}
</div></section>`; },
  },

  about: {
    title: (t) => t('Hakkımızda | Teknoart Makina', 'About us | Teknoart Makina'),
    desc: (t) => t('Teknoart Makina 2000 yılından beri alüminyum panjur kutusu ve lamel kesim makinelerini kendi tasarımıyla üretiyor.', 'Teknoart Makina has built aluminium shutter box and slat cutting machines to its own design since 2000.'),
    body: (k) => { const { t } = k; return `
<section class="hero hero--page on-red">
<div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('2000’den beri panjurun içindeyiz.', 'In the shutter trade since 2000.')}</h1><p class="lead">${t('Kesim makinesi ve ölçüm konveyörü yapıyoruz. Tasarımı da imalatı da bizim.', 'We make cutting machines and measuring conveyors, from the drawing to the finished machine.')}</p></div></div>
${img('atolye-genis', 960, 400, t('Atölyede otomatik kesim makinesi ve iki yanındaki konveyör hattı', 'Automatic cutting machine in the workshop with conveyor lines on both sides'), 'class="hero-photo" style="object-position: 38% 50%" fetchpriority="high"')}
</section>

<section class="section"><div class="container split">
<div><h2>${t('Tasarım bize ait.', 'The design is ours.')}</h2>
<p class="lead">${t('Makinelerimiz kendi özgün tasarımımızdır. Uzun araştırmaların ardından, en yüksek verimi verecek ve rahat kullanılacak biçimde çizilir.', 'Our machines are our own original designs, drawn after long research for the highest output and for comfortable use.')}</p>
<p>${t('Manuel makinenin kırmızı kavisi bıçağın yolunu izler. Makineyi uzaktan tanıtan da odur.', 'The red arc of the manual machine follows the path of the blade. It is also how you recognise the machine from across the workshop.')}</p></div>
<figure>${img('kavis', 560, 679, t('Manuel makinenin kırmızı kavisli bıçak muhafazası', 'The red arched blade guard of the manual machine'), 'class="arc" loading="lazy"')}</figure>
</div></section>

<section class="section" style="padding-top: 0"><div class="container">
<div class="head"><h2>${t('Kimler Teknoart’la kesiyor?', 'Who cuts with Teknoart?')}</h2></div>
<ul class="who">
<li><h3>${t('Küçük atölyeler', 'Small workshops')}</h3><div><p class="lead">${t('En az yatırımla başlar. Mekanik olduğu için dünyanın birçok yerinde çok tercih edilen ikili budur.', 'They start with the smallest investment. Being mechanical, this pair is popular in many parts of the world.')}</p><p class="pair"><a class="link" href="${k.url('manuel')}">${t('Manuel makine', 'Manual machine')}</a><a class="link" href="${k.url('manuelKonveyor')}">${t('Manuel konveyör', 'Manual conveyor')}</a></p></div></li>
<li><h3>${t('Panjur fabrikaları', 'Shutter factories')}</h3><div><p class="lead">${t('Hız ve verim için otomatik makineyi servo konveyörle birlikte kurar.', 'For speed and output they run the automatic machine together with the servo conveyor.')}</p><p class="pair"><a class="link" href="${k.url('otomatik')}">${t('Otomatik makine', 'Automatic machine')}</a><a class="link" href="${k.url('servoKonveyor')}">${t('Servo konveyör', 'Servo conveyor')}</a></p></div></li>
<li><h3>${t('Veranda ve kış bahçesi imalatçıları', 'Veranda and winter garden makers')}</h3><div><p class="lead">${t('Kış bahçesinin büyük profillerini de bu makinelerde keser.', 'They cut the large profiles of a winter garden on these machines too.')}</p><p class="pair"><a class="link" href="${k.url('products')}">${t('Bütün ürünler', 'All products')}</a></p></div></li>
</ul></div></section>

<section class="section on-night"><div class="container split split--flip">
<div><h2>${t('Kalite ayrıntıda gizlidir.', 'Quality hides in the details.')}</h2>
<p class="lead">${t('İmalat ilkemiz bu. Ekipmanı en kalitelisinden seçiyor, makineyi müşterinin üretimine göre kuruyoruz.', 'That is our rule in the workshop. We choose the best equipment and set the machine up for the customer’s own production.')}</p>
<a class="link" href="${k.url('products')}">${t('Makinelere ve konveyörlere bakın', 'See the machines and conveyors')}</a></div>
<figure>${img('kesim-kutu', 800, 677, t('Bıçak uzun bir panjur kutusu profilini keserken', 'The blade cutting a long shutter box profile'), 'class="arc" loading="lazy"')}<figcaption>${t('Panjur kutusu tezgâhta: bıçak, baskı ve yaslama yüzeyi.', 'A shutter box on the bed: blade, clamp and backing plate.')}</figcaption></figure>
</div></section>`; },
  },

  products: {
    title: (t) => t('Ürünler: Panjur Kesim Makineleri ve Konveyörler | Teknoart Makina', 'Products: Shutter Cutting Machines and Conveyors | Teknoart Makina'),
    desc: (t) => t('Manuel ve otomatik panjur kutusu ve lamel kesim makineleri; manuel ve servo ölçüm konveyörleri. Kapasite ve farklar.', 'Manual and automatic shutter box and slat cutting machines; manual and servo measuring conveyors. Capacities and differences.'),
    body: (k) => { const { t } = k; return `
<section class="hero hero--page on-red">
<div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('Ürünler', 'Products')}</h1>
<p class="lead">${t('Bir hat iki parçadan oluşur: kesen makine ve ölçüyü veren konveyör.', 'A line has two parts: the machine that cuts and the conveyor that sets the length.')}</p>
<nav class="jump" aria-label="${t('Ürün bölümleri', 'Product sections')}"><a class="link" href="#${t('kesim', 'cutting')}">${t('Kesim makineleri', 'Cutting machines')}</a><a class="link" href="#${t('konveyor', 'conveyors')}">${t('Konveyörler', 'Conveyors')}</a></nav></div></div>
${img('otomatik-tabla', 878, 750, t('Otomatik makinenin tablası ve konveyör dayaması', 'Bed of the automatic machine with the conveyor stop'), 'class="hero-photo" fetchpriority="high"')}
</section>

<section class="section" id="${t('kesim', 'cutting')}" style="padding-bottom: 0"><div class="container">
<div class="head"><h2>${t('Panjur kutusu ve lamel kesim makineleri', 'Shutter box and slat cutting machines')}</h2>
<p class="lead">${t('Kutunun ön ve arka kapağı birlikte kesilir. Lameller paket hâlinde, isterseniz iki paket yan yana girer. İki makinenin kapasitesi aynıdır:', 'Front and back covers of the box are cut together. Slats go in as a pack, or two packs side by side. Both machines share the same capacity:')}</p></div>
${k.scale()}</div>
<div class="types">
<article class="type type--manuel"><div class="type-pic">${k.machine.manuel('loading="lazy" style="view-transition-name: m-manuel"')}</div><div class="type-text"><h3>${t('Manuel kesimli', 'Manual cutting')}</h3><p>${t('Bıçağı kolla indirirsiniz. Az yatırım ister; küçük atölye de büyük imalatçı da kullanır.', 'You lower the blade with the handle. It needs little investment and suits small workshops and large makers alike.')}</p><a class="btn" href="${k.url('manuel')}">${t('Manuel makineyi inceleyin', 'View the manual machine')}</a></div></article>
<article class="type"><div class="type-pic">${k.machine.otomatik('loading="lazy" style="view-transition-name: m-otomatik"')}</div><div class="type-text"><h3>${t('Otomatik kesimli', 'Automatic cutting')}</h3><p>${t('Bıçak pnömatik sistemle iner. Servo konveyörle birlikte en yüksek hıza çıkar; büyük fabrikaların tercihi.', 'The blade comes down pneumatically. Paired with the servo conveyor it reaches full speed; the choice of large factories.')}</p><a class="btn" href="${k.url('otomatik')}">${t('Otomatik makineyi inceleyin', 'View the automatic machine')}</a></div></article>
</div></section>

<section class="section on-night" id="${t('konveyor', 'conveyors')}" style="margin-top: var(--section-gap)"><div class="container">
<div class="head"><h2>${t('Konveyörler', 'Conveyors')}</h2><p class="lead">${t('İkisi de standart 6 metredir, isteğe göre uzar ya da kısalır. Farkı deneyerek görün.', 'Both are 6 metres as standard and can be built longer or shorter. Try the difference yourself.')}</p></div>
<div class="rails">
<div class="rail-row"><div><h3>${t('Manuel', 'Manual')}</h3><p>${t('Dayamayı elle ölçüye getirir, elle frenlersiniz.', 'You bring the stop to length by hand and lock it by hand.')}</p><a class="link" href="${k.url('manuelKonveyor')}">${t('Manuel konveyörü inceleyin', 'View the manual conveyor')}</a></div>${k.rail('manuel')}</div>
<div class="rail-row"><div><h3>${t('Otomatik servo', 'Automatic servo')}</h3><p>${t('Ölçüye dokunursunuz, dayama kendi gider ve durur.', 'You tap a length; the stop drives there and holds.')}</p><a class="link" href="${k.url('servoKonveyor')}">${t('Servo konveyörü inceleyin', 'View the servo conveyor')}</a></div>${k.rail('servo')}</div>
</div></div></section>`; },
  },

  manuel: {
    title: (t) => t('Manuel Kesimli Panjur Kutu ve Lamel Kesim Makinası | Teknoart', 'Manual Shutter Box and Slat Cutting Machine | Teknoart'),
    desc: (t) => t('Manuel panjur kutusu ve lamel kesim makinesi: 400 × 400 mm kutu, 400 × 150 mm lamel, 600 mm bıçak. Az yatırımla başlayan atölyeler için.', 'Manual shutter box and slat cutting machine: 400 × 400 mm box, 400 × 150 mm slats, 600 mm blade. For workshops starting small.'),
    body: (k) => { const { t } = k; return `
<section class="hero hero--product on-red">
<div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('Manuel kesimli panjur kutusu ve lamel makinesi', 'Manual shutter box and slat cutting machine')}</h1>
<p class="lead">${t('Bıçağı kolla siz indirirsiniz.', 'You bring the blade down with the handle.')}</p>${k.actions('?makine=manuel')}</div></div>
${k.machine.manuel('class="hero-machine" fetchpriority="high" style="view-transition-name: m-manuel"')}
</section>
<section class="section"><div class="container"><div class="head"><h2>${t('Kutunun ön ve arka kapağı birlikte kesilir.', 'Front and back box covers are cut together.')}</h2></div>${k.scale()}</div></section>
<section class="section" style="padding-top: 0"><div class="container split">
<div><h2>${t('Az yatırımla başlar.', 'Starts with a small investment.')}</h2><p class="lead">${t('Mekanik yapısıyla küçük atölyenin de büyük imalatçının da tercih ettiği makine.', 'A mechanical machine chosen by small workshops and large makers alike.')}</p>
${k.table([[t('Kesim', 'Cutting'), t('Elle, kolla', 'By hand, with a lever')], k.cap.box, k.cap.slat, k.cap.blade, [t('Konveyör', 'Conveyor'), t('Manuel ya da servo', 'Manual or servo')]])}</div>
<figure>${img('kesim-kutu-yakin', 616, 482, t('Manuel makinede bıçak ve sarı baskı, panjur kutusunun üzerinde', 'Blade and yellow clamp over a shutter box on the manual machine'), 'class="arc" loading="lazy"')}</figure>
</div></section>
<section class="section" style="padding-top: 0"><div class="container"><div class="head"><h2>${t('Manuel makine iş başında', 'The manual machine at work')}</h2></div><div class="videos">
${k.video('XQDFBsabN60', 'kesim-lamel', 800, 600, t('Video: manuel panjur testeresi', 'Video: manual shutter saw'))}
${k.video('0UYMT2bB26A', 'kesim-kutu', 800, 677, t('Video: manuel testere ve otomatik konveyör', 'Video: manual saw with automatic conveyor'))}
</div></div></section>
<section class="section on-night"><div class="container split"><div><h2>${t('Yanına bir konveyör seçin.', 'Choose a conveyor to go with it.')}</h2></div><div>${k.conveyorChoices()}</div></div></section>`; },
  },

  otomatik: {
    title: (t) => t('Otomatik Kesimli Panjur Kutu ve Lamel Kesim Makinası | Teknoart', 'Automatic Shutter Box and Slat Cutting Machine | Teknoart'),
    desc: (t) => t('Pnömatik panjur kutusu ve lamel kesim makinesi: 400 × 400 mm kutu, 400 × 150 mm lamel, 600 mm bıçak. Büyük ölçekli üretim için.', 'Pneumatic shutter box and slat cutting machine: 400 × 400 mm box, 400 × 150 mm slats, 600 mm blade. For large-scale production.'),
    body: (k) => { const { t } = k; return `
<section class="hero hero--product hero--auto on-red">
<div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('Otomatik kesimli panjur kutusu ve lamel makinesi', 'Automatic shutter box and slat cutting machine')}</h1>
<p class="lead">${t('Pnömatik sistem bıçağı sizin yerinize indirir.', 'The pneumatic system lowers the blade for you.')}</p>${k.actions('?makine=otomatik')}</div></div>
${k.machine.otomatik('class="hero-machine" fetchpriority="high" style="view-transition-name: m-otomatik"')}
</section>
<section class="section"><div class="container"><div class="head"><h2>${t('İki lamel paketi yan yana kesilir.', 'Two slat packs, cut side by side.')}</h2></div>${k.scale()}</div></section>
<section class="section" style="padding-top: 0"><div class="container split">
<div><h2>${t('Seri üretim için kuruldu.', 'Built for series production.')}</h2><p class="lead">${t('Büyük ölçekli panjur fabrikalarının tercihi. Otomatik konveyörle birlikte en yüksek hıza ve verime ulaşır.', 'The choice of large shutter factories. Together with the automatic conveyor it reaches its highest speed and output.')}</p>
${k.table([[t('Kesim', 'Cutting'), t('Pnömatik, otomatik', 'Pneumatic, automatic')], k.cap.box, k.cap.slat, k.cap.blade, [t('Konveyör', 'Conveyor'), t('Servo önerilir, manuel de bağlanır', 'Servo recommended, manual also fits')]])}</div>
<figure>${img('otomatik-hava', 600, 520, t('Otomatik makinenin hava şartlandırıcısı ve kumanda panosu', 'Air preparation unit and control cabinet of the automatic machine'), 'class="arc" loading="lazy"')}</figure>
</div></section>
<section class="section" style="padding-top: 0"><div class="container"><div class="head"><h2>${t('Otomatik makine iş başında', 'The automatic machine at work')}</h2></div><div class="videos">
${k.video('PuboArtCz-A', 'sikma', 1280, 720, t('Video: otomatik panjur testeresi', 'Video: automatic shutter saw'))}
${k.video('MrEZe3wf35A', 'otomatik-kesim', 1280, 720, t('Video: panjur testeresi, uzun çekim', 'Video: shutter saw, long take'))}
</div></div></section>
<section class="section on-night"><div class="container split"><div><h2>${t('Yanına bir konveyör seçin.', 'Choose a conveyor to go with it.')}</h2></div><div>${k.conveyorChoices()}</div></div></section>`; },
  },

  manuelKonveyor: {
    title: (t) => t('Manuel Konveyör | Teknoart Makina', 'Manual Conveyor | Teknoart Makina'),
    desc: (t) => t('Panjur kutusu ve lamel kesimi için manuel ölçüm konveyörü. El freni, standart 6 metre, isteğe göre boy.', 'Manual measuring conveyor for shutter box and slat cutting. Hand brake, 6 metres as standard, other lengths on request.'),
    body: (k) => { const { t } = k; return `
<section class="hero hero--page on-red"><div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('Manuel konveyör', 'Manual conveyor')}</h1><p class="lead">${t('Dayamayı çekin, frenleyin, kesin.', 'Pull the stop, brake it, cut.')}</p>${k.actions('?konveyor=manuel')}</div></div>
${img('otomatik-tabla', 878, 750, t('Makaralı konveyör ve elle ayarlanan dayama', 'Roller conveyor with its hand-set stop'), 'class="hero-photo" style="object-position: 60% 100%" fetchpriority="high"')}
</section>
<section class="section on-night"><div class="container"><div class="head"><h2>${t('Ölçü elinizin altında.', 'The length is in your hand.')}</h2></div>${k.rail('manuel')}</div></section>
<section class="section"><div class="container split">
<div><h2>${t('Motoru yok, freni elinizde.', 'No motor, and the brake is in your hand.')}</h2><p class="lead">${t('Az yatırım istediği için küçük atölyeler seçer. Büyük ölçekli imalat yapan firmalar da kullanır.', 'Small workshops choose it for the low investment. Large-scale makers use it as well.')}</p></div>
<div>${k.table([[t('Ölçüm', 'Measuring'), t('Elle', 'By hand')], [t('Fren', 'Brake'), t('Elle', 'By hand')], [t('Standart boy', 'Standard length'), '6 m'], [t('Özel boy', 'Custom length'), t('İsteğe göre daha uzun ya da kısa', 'Longer or shorter on request')]])}</div>
</div></section>
<section class="section on-night"><div class="container split"><div><h2>${t('Hangi makineye bağlanacak?', 'Which machine will it feed?')}</h2></div><div>${k.machineChoices()}</div></div></section>`; },
  },

  servoKonveyor: {
    title: (t) => t('Otomatik Servo Sistemli Konveyör | Teknoart Makina', 'Automatic Servo Conveyor | Teknoart Makina'),
    desc: (t) => t('Servo motorlu, dokunmatik ekranlı ölçüm konveyörü. USB ile ölçü aktarımı, kesim reçetesi, barkod etiketi, standart 6 metre.', 'Servo-driven measuring conveyor with touch screen. USB transfer of lengths, cutting recipes, barcode labels, 6 metres as standard.'),
    body: (k) => { const { t } = k; return `
<section class="hero hero--page on-red"><div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('Otomatik servo konveyör', 'Automatic servo conveyor')}</h1><p class="lead">${t('Ölçüye dokunun, dayama oraya gitsin.', 'Tap a length and the stop goes there.')}</p>${k.actions('?konveyor=servo')}</div></div>
${img('ekran', 1280, 720, t('Servo konveyörün dokunmatik ekranı', 'Touch screen of the servo conveyor'), 'class="hero-photo" style="object-position: 62% 50%" fetchpriority="high"')}
</section>
<section class="section on-night"><div class="container"><div class="head"><h2>${t('On hazır ölçü, tek dokunuş.', 'Ten presets, one tap.')}</h2></div>${k.rail('servo')}</div></section>
<section class="section"><div class="container split">
<div><h2>${t('Kesim listesi USB’den gelir.', 'The cutting list arrives on a USB stick.')}</h2><p class="lead">${t('Optimizasyon programınızın ölçülerini USB bellekle aktarın. Kesilen her parçaya barkod etiketi basın.', 'Bring the lengths from your optimisation software on a USB stick. Print a barcode label for every piece you cut.')}</p></div>
<div>${k.table([[t('Tahrik', 'Drive'), t('Servo motor', 'Servo motor')], [t('Kumanda', 'Control'), t('Dokunmatik ekran', 'Touch screen')], [t('Ölçü girişi', 'Length input'), t('USB bellek ya da elle kesim reçetesi', 'USB stick or a cutting recipe entered by hand')], [t('Etiket', 'Labels'), t('Yazıcıdan barkod etiketi', 'Barcode labels from a printer')], [t('Standart boy', 'Standard length'), t('6 m, isteğe göre uzar ya da kısalır', '6 m, longer or shorter on request')]])}</div>
</div></section>
<section class="section" style="padding-top: 0"><div class="container"><div class="head"><h2>${t('Servo konveyör iş başında', 'The servo conveyor at work')}</h2></div><div class="videos">
${k.video('Bra-5QzTvsg', 'ekran', 1280, 720, t('Video: panjur testere makinesi ve otomatik konveyör', 'Video: shutter saw with automatic conveyor'))}
${k.video('0UYMT2bB26A', 'kesim-kutu', 800, 677, t('Video: manuel testere ve otomatik konveyör', 'Video: manual saw with automatic conveyor'))}
</div></div></section>
<section class="section on-night"><div class="container split"><div><h2>${t('Hangi makineye bağlanacak?', 'Which machine will it feed?')}</h2></div><div>${k.machineChoices()}</div></div></section>`; },
  },

  contact: {
    title: (t) => t('Bize Ulaşın ve Teklif Alın | Teknoart Makina', 'Contact and Quotes | Teknoart Makina'),
    desc: (t) => t('Teknoart Makina, Rami Emintaş Sanayi Sitesi, Bayrampaşa, İstanbul. Telefon 0212 544 64 90. Makinenizi seçin, teklif isteyin.', 'Teknoart Makina, Rami Emintas Industrial Estate, Bayrampasa, Istanbul. Phone +90 212 544 64 90. Choose your machine and request a quote.'),
    body: (k) => { const { t } = k;
      const radios = (name, label, opts) => `<fieldset><legend>${label}</legend><div class="opts">${opts.map(([key, text], n) => `<label><input type="radio" name="${name}" value="${text}" data-key="${key}" data-label="${label}"${n === opts.length - 1 ? ' checked' : ''}>${text}</label>`).join('')}</div></fieldset>`;
      const field = (name, label, attrs) => `<div class="f"><label for="${name}">${label}</label><input id="${name}" name="${name}" data-label="${label}" ${attrs}></div>`;
      return `
<section class="hero hero--page hero--contact on-red"><div class="field" aria-hidden="true"></div>
<div class="container hero-in"><div class="hero-text"><h1>${t('Bize ulaşın', 'Contact us')}</h1><p class="lead">${t('Ne kestiğinizi anlatın, size uygun hattı birlikte belirleyelim.', 'Tell us what you cut and we will work out the right line together.')}</p><div class="actions"><a class="btn" href="#${t('teklif', 'quote')}">${t('Teklif isteyin', 'Request a quote')}</a></div></div></div>
<div class="contact-facts"><a class="contact-tel" href="tel:${TEL}">${k.tel}</a><a class="contact-mail" href="mailto:${MAIL}">${MAIL}</a></div>
</section>

<section class="section" id="${t('teklif', 'quote')}"><div class="container">
<div class="head"><h2>${t('Hattınızı seçin, mesajınız hazır olsun.', 'Choose your line, get your message ready.')}</h2></div>
<div class="quote">
<form class="quote-form">
${radios('makine', t('Kesim makinesi', 'Cutting machine'), [['manuel', t('Manuel kesimli', 'Manual')], ['otomatik', t('Otomatik kesimli', 'Automatic')], ['', t('Karar vermedim', 'Not sure yet')]])}
${radios('konveyor', t('Konveyör', 'Conveyor'), [['yok', t('İstemiyorum', 'Not needed')], ['manuel', t('Manuel', 'Manual')], ['servo', t('Otomatik servo', 'Automatic servo')], ['', t('Karar vermedim', 'Not sure yet')]])}
<div class="fields">
${field('boy', t('Konveyör boyu (metre)', 'Conveyor length (metres)'), 'inputmode="decimal" placeholder="6"')}
${field('yer', t('Şehir, ülke', 'City, country'), 'autocomplete="address-level2"')}
${field('ad', t('Adınız ve firmanız', 'Your name and company'), 'autocomplete="name"')}
${field('telefon', t('Telefonunuz', 'Your phone'), 'type="tel" autocomplete="tel"')}
<div class="f f--full"><label for="not">${t('Eklemek istedikleriniz', 'Anything to add')}</label><textarea id="not" name="not" data-label="${t('Not', 'Note')}"></textarea></div>
</div></form>
<div class="quote-out"><div class="f"><label for="mesaj">${t('Mesajınız', 'Your message')}</label></div>
<textarea id="mesaj"></textarea>
<a class="btn" id="gonder" href="mailto:${MAIL}" data-subject="${t('Teklif isteği', 'Quote request')}">${t('E-postada aç', 'Open in e-mail')}</a>
<button class="btn btn--quiet" id="kopyala" type="button" data-done="${t('Kopyalandı', 'Copied')}">${t('Mesajı kopyala', 'Copy the message')}</button>
<p class="note">${t(`E-posta programınız bu metinle açılır, göndermek size kalır. Açılmazsa metni kopyalayıp ${MAIL} adresine yollayın.`, `Your e-mail program opens with this text and you press send. If it does not open, copy the text and send it to ${MAIL}.`)}</p></div>
</div></div></section>

<section class="section" style="padding-top: 0"><div class="container place">
<div><h2>${t('Rami’deyiz.', 'Find us in Rami.')}</h2><address>Yenidoğan Mah. Rami Kışla Caddesi<br>Rami Emintaş Sanayi Sitesi No: 87/242<br>34030 Bayrampaşa, ${t('İstanbul', 'Istanbul, Türkiye')}</address><a class="link" href="https://www.google.com/maps/dir/?api=1&amp;destination=Teknoart+Makina&amp;destination_place_id=ChIJIcbhvFe7yhQRkFeLb7Ii8dc">${t('Yol tarifi alın', 'Get directions')}</a></div>
<iframe title="${t('Teknoart Makina konumu, Google Haritalar', 'Teknoart Makina on Google Maps')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1504!2d28.914888!3d41.0451318!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cabb57bce1c621:0xd7f122b26f8b5790!2sTeknoart%20Makina!5e0!3m2!1s${k.L}!2str!4v1645430534699!5m2!1s${k.L}!2str"></iframe>
</div></section>`; },
  },
};

function layout(id, L) {
  const k = kit(L);
  const { t, i } = k;
  const page = pages[id];
  const current = (nav) => (nav === id || (nav === 'products' && ['manuel', 'otomatik', 'manuelKonveyor', 'servoKonveyor'].includes(id)) ? ' aria-current="page"' : '');
  const links = [['about', t('Hakkımızda', 'About us')], ['products', t('Ürünler', 'Products')], ['contact', t('Bize Ulaşın', 'Contact')]];
  const li = links.map(([n, label]) => `<li><a href="${k.url(n)}"${current(n)}>${label}</a></li>`).join('');
  const other = `<a class="lang" lang="${t('en', 'tr')}" hreflang="${t('en', 'tr')}" href="${URLS[id][1 - i]}">${t('English', 'Türkçe')}</a>`;
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Teknoart Makina', legalName: 'Teknoart Makina Kalıp Sanayi Ticaret Limited Şirketi', url: `${ORIGIN}/`, logo: `${ORIGIN}/assets/logo.svg`, foundingDate: '2000', email: MAIL, telephone: TEL, address: { '@type': 'PostalAddress', streetAddress: 'Yenidoğan Mah. Rami Kışla Caddesi Rami Emintaş Sanayi Sitesi No: 87/242', postalCode: '34030', addressLocality: 'Bayrampaşa', addressRegion: 'İstanbul', addressCountry: 'TR' } };
  return `<!DOCTYPE html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title(t)}</title>
<meta name="description" content="${page.desc(t)}">
<meta name="theme-color" content="#cb1d1d">
${PREVIEW ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${ORIGIN}${k.url(id)}">
<link rel="alternate" hreflang="tr" href="${ORIGIN}${URLS[id][0]}">
<link rel="alternate" hreflang="en" href="${ORIGIN}${URLS[id][1]}">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}${URLS[id][0]}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Teknoart Makina">
<meta property="og:title" content="${page.title(t)}"><meta property="og:description" content="${page.desc(t)}">
<meta property="og:url" content="${ORIGIN}${k.url(id)}"><meta property="og:image" content="${ORIGIN}/assets/img/paylasim.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/font/semi.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/app.js" defer></script>
<script type="application/ld+json">${JSON.stringify(org)}</script>
</head>
<body>
<a class="skip" href="#${t('icerik', 'content')}">${t('İçeriğe geç', 'Skip to content')}</a>
<header class="bar"><div class="container bar-in">
<a class="logo" href="${k.url('home')}" aria-label="${t('Teknoart, ana sayfa', 'Teknoart, home page')}">${logo}</a>
<nav aria-label="${t('Ana menü', 'Main menu')}"><ul class="nav">${li}</ul></nav>
<a class="bar-tel" href="tel:${TEL}">${k.tel}</a>
${other}
<button class="menu-btn" type="button" popovertarget="menu">${t('Menü', 'Menu')}</button>
</div></header>
<nav class="menu on-red" id="menu" popover aria-label="${t('Menü', 'Menu')}"><button type="button" popovertarget="menu" popovertargetaction="hide">${t('Kapat', 'Close')}</button><ul><li><a href="${k.url('home')}"${current('home')}>${t('Ana sayfa', 'Home')}</a></li>${li}</ul><a class="link hero-tel" href="tel:${TEL}">${k.tel}</a></nav>
<main id="${t('icerik', 'content')}">${page.body(k)}
</main>
<footer class="foot on-red"><div class="container">
${id === 'contact' ? '' : `<div class="foot-ask"><h2>${t('Boyunu siz söyleyin, konveyörü ona göre yapalım.', 'Name the length and we build the conveyor to it.')}</h2><a class="foot-tel" href="tel:${TEL}">${k.tel}</a><a class="btn" href="${k.quoteUrl()}">${t('Teklif isteyin', 'Request a quote')}</a></div>`}
<div class="foot-in">
<div><a class="logo" href="${k.url('home')}" aria-label="${t('Teknoart, ana sayfa', 'Teknoart, home page')}">${logo}</a><p>Teknoart Makina Kalıp Sanayi Ticaret Limited Şirketi</p></div>
<address>Yenidoğan Mah. Rami Kışla Caddesi<br>Rami Emintaş Sanayi Sitesi No: 87/242<br>34030 Bayrampaşa, ${t('İstanbul', 'Istanbul, Türkiye')}<br><a href="mailto:${MAIL}">${MAIL}</a></address>
<nav aria-label="${t('Alt menü', 'Footer menu')}"><ul>${li}</ul></nav>
</div></div></footer>
</body>
</html>
`;
}

const save = (path, text) => { const file = `${OUT}${path}`; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, path.endsWith('.html') ? text.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}/`) : text); };
if (PREVIEW) { cpSync('site/assets', 'docs/assets', { recursive: true }); save('/.nojekyll', ''); }
const fileFor = (u) => (u.endsWith('/') ? `${u}index.html` : u);

for (const id of Object.keys(URLS)) for (const [i, L] of ['tr', 'en'].entries()) save(fileFor(URLS[id][i]), layout(id, L));

const mark = (vb, d, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><path d="${d}" fill="none" stroke="${c}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
save('/assets/logo.svg', mark('208 10 1184 202', LOGO, '#cb1d1d'));
save('/assets/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#cb1d1d"/><path d="M19 21H45M32 21V46" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>');
save('/404.html', layout('home', 'tr').replace(/<title>.*?<\/title>/, '<title>Sayfa bulunamadı | Teknoart Makina</title>').replace(/<main[\s\S]*<\/main>/, '<main id="icerik"><section class="section"><div class="container head"><h1>Bu sayfa taşınmış.</h1><p class="lead">Aradığınız makine <a href="/urunler/">Ürünler</a> sayfasında. <span lang="en">Looking for a machine? See our <a href="/en/products/">products</a>.</span></p></div></section></main>').replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, '').replace('<meta name="theme-color"', '<meta name="robots" content="noindex"><meta name="theme-color"'));
save('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(URLS).flat().map((u) => `<url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
save('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
save('/.htaccess', `ErrorDocument 404 /404.html
# Addresses of the old WordPress site
RedirectMatch 301 ^/panjur-kutu-lamel-kesim-makinasi\\.html$ /urunler/
RedirectMatch 301 ^/shutter-box-lamella-cutting-machine\\.html$ /en/products/
RedirectMatch 301 ^/en/category/ /en/products/
RedirectMatch 301 ^/category/.*-en/?$ /en/products/
RedirectMatch 301 ^/category/hakkimizda/?$ /hakkimizda/
RedirectMatch 301 ^/(category|tag)/ /urunler/
RedirectMatch 301 ^/author/ /hakkimizda/
RedirectMatch 301 ^/(comments/)?feed/?$ /
`);
console.log('ok');
