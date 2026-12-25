/* 25.12.2026 (Umut "arkada uygulama bırakma"): Kapanış, Matbu ve Yer Gösterme artık Doğuş Cep'in içinde (asıl dosyalar dogusportal deposu, cep/).
   Bu adrese gelen (eski kısayol, WhatsApp düğmesi, eski bildirim) Cep'teki aynı ekrana geçer.
   Bu tarayıcıda yarım kalmış taslak, gitmemiş kapanış, bekleyen yer gösterme ve gider listesi varsa adresin # bölümünde Cep'e verilir
   (sunuculara gitmez, Cep okur okumaz adresten siler; yalnız bu adresten geleni kabul eder). Buradan hiçbir şey silinmez, verilen işaretlenir. */
(async function () {
  var uyg = document.currentScript.dataset.uyg, HEDEF = 'https://dogusportal.com/cep/?uyg=' + uyg, SINIR = 1000000, ISARET = 'cep_tasindi_v1';
  var oku = function (k, b) { try { return JSON.parse(localStorage.getItem(k)) || b; } catch (e) { return b; } };
  if (uyg === 'kapanis' && /[?&]pd=1/.test(location.search)) { location.replace('https://dogusportal.com/cep/kapanis/?pd=1' + location.hash); return; }

  var verilen = oku(ISARET, {}), yeni = [], v = { taslak: {}, kayit: [], gider: [], yg: [] }, boy = 0, sigmayan = 0, ygKaldi = false;
  function koy(ad, deger, ekle) {
    if (verilen[ad]) return true;
    var n = new Blob([JSON.stringify(deger)]).size + 60;
    if (boy + n > SINIR) { sigmayan++; return false; }
    boy += n; ekle(); yeni.push(ad); return true;
  }
  try {
    var bek = oku('kapanis_records_v2_pending', {});
    oku('kapanis_records_v2', []).forEach(function (r) { if (r && bek[String(r.id)]) koy('kayit:' + r.id, r, function () { v.kayit.push(r); }); });
    oku('yg_bekleyen', []).forEach(function (k) { if (k && k.kid && k.body && !koy('yg:' + k.kid, k, function () { v.yg.push(k); })) ygKaldi = true; });
    oku('kapanis_expenses', []).forEach(function (g) { if (g && g.id) koy('gider:' + g.id, g, function () { v.gider.push(g); }); });
    Object.keys(localStorage).filter(function (k) { return /^evrak_draft_/.test(k); }).forEach(function (k) {
      var d = localStorage.getItem(k); koy('taslak:' + k, d, function () { v.taslak[k] = d; });
    });
  } catch (e) {}

  if (ygKaldi) {   // adrese sığmayacak kadar büyük form: buradan, kayıtlı girişle gönderilir
    var f = document.createElement('iframe'); f.hidden = true; f.src = '/matbuevraklar/bekleyen.html'; document.body.appendChild(f);
  }
  if (yeni.length) {
    try { await fetch('https://dogusportal.com/cep/manifest.json', { mode: 'no-cors', cache: 'no-store' }); }   // ulaşılamıyorsa verildi sayma
    catch (e) { document.getElementById('d').textContent = 'İnternet bağlantısı yok. Bağlantı gelince bu sayfayı yenileyebilirsiniz.'; return; }
    HEDEF += '#tasi=' + btoa(unescape(encodeURIComponent(JSON.stringify(v))));
    yeni.forEach(function (a) { verilen[a] = 1; });
    try { localStorage.setItem(ISARET, JSON.stringify(verilen)); } catch (e) {}
  }
  document.getElementById('a').href = HEDEF;
  if (sigmayan) { document.getElementById('d').textContent = 'Bu telefonda büyük bir form ya da taslak kaldı' + (ygKaldi ? ', şimdi gönderiliyor. Bir dakika sonra' : '. Silinmedi;') + ' Doğuş Cep’e geçebilirsiniz.'; return; }
  location.replace(HEDEF);
})();
