const mineflayer = require('mineflayer');
const express = require('express');

const YETKILI_OYUNCU = "Mirac237824";
const ADMIN_SIFRE = process.env.BOT_SIFRE || "kekmc2027";

const AYARLAR = {
  serverHost: "kekmc.mcsh.gg",
  serverPort: 25565,
  botUsername: "KEKMCBOT",
  botChunk: 1,
  siteLink: "https://netlify.app",
  dcLink: "https://discord.gg",
  kurucuCevaplar: {
    "sa": "As kral hoş geldin, sunucu sana emanet!",
    "selam": "Aleykümselam patron, hoş geldin!",
    "merhaba": "Merhaba kurucum, yine ortalığı yakıyorsun!",
    "naber": "İyidir kral, 7/24 nöbetteyim. Senden naber?",
    "nasılsın": "Sen sunucuya girince daha iyi oldum patron!",
    "bot": "Emret kurucum, bir isteğin mi var?",
    "eyvallah": "Ne demek patron, görevimiz!",
    "görüşürüz": "Görüşürüz kral, gözüm sunucuda merak etme!"
  },
  cevaplar: {
    "ip": "Sunucu IP adresimiz: kekmc.mcsh.gg",
    "sürüm": "Sunucumuz Java 1.21.11 Fabric sürümündedir.",
    "site": "Resmi web sitemiz: https://netlify.app",
    "web": "Resmi web sitemiz: https://netlify.app",
    "discord": "Resmi Discord sunucumuz: https://discord.gg",
    "dc": "Resmi Discord sunucumuz: https://discord.gg",
    "kural": "Kurallar: Saygı kurallarını aşmamak, tamamen CAPS (büyük harf) yazmamak ve harf uzatmamak!",
    "vip": "VIP, MVIP, AVIP ve KEKVIP almak veya bilgi için Discord sunucumuza gelebilirsin: https://discord.gg",
    "oyun": "Sunucumuzda ASMP (Aktif), BoxPVP, Prison, MMORPG ve Skyblock oyun modları bulunmaktadır.",
    "yardım": "Komutlar için /help yazabilir veya Discord'dan yetkililere ulaşabilirsin.",
    "merhaba": "Merhaba! KEKMC sunucusuna hoş geldin!",
    "selam": "Aleykümselam, KEKMC'ye hoş geldin!",
    "sa": "Aleykümselam, KEKMC'ye hoş geldin!"
  }
};

let bot, botSunucuda = false, sonDurum = "Sunucuya bağlanılıyor...", baslangicZamani = Date.now(), reconnectAttempts = 0, antiAfkTimer, boxpvpKorumaTimer, sonCevapZamani = 0;
let sonMesajlar = [];
let manuelDurduruldu = false;

function logEkle(metin) {
  const saat = new Date().toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul' });
  sonMesajlar.push('[' + saat + '] ' + metin);
  if (sonMesajlar.length > 15) sonMesajlar.shift();
}

function calismaSuresi() {
  const toplamSaniye = Math.floor((Date.now() - baslangicZamani) / 1000);
  const saat = Math.floor(toplamSaniye / 3600);
  const dakika = Math.floor((toplamSaniye % 3600) / 60);
  const saniye = toplamSaniye % 60;
  return saat + " saat, " + dakika + " dakika, " + saniye + " saniye";
}

const app = express();
app.use(express.urlencoded({ extended: true }));

app.get('/canli', (req, res) => {
  let konum = "Bilinmiyor", can = 20, yemek = 20, oyuncular = [], bloklar = [], yon = 0;
  if (bot && bot.entity) {
    const p = bot.entity.position;
    konum = 'X: ' + Math.round(p.x) + ', Y: ' + Math.round(p.y) + ', Z: ' + Math.round(p.z);
    can = Math.round(bot.health || 20);
    yemek = Math.round(bot.food || 20);
    yon = bot.entity.yaw || 0;
    for (let dx = -7; dx <= 7; dx++) {
      let satir = [];
      for (let dz = -7; dz <= 7; dz++) {
        const b = bot.blockAt(p.offset(dx, -1, dz));
        const ust = bot.blockAt(p.offset(dx, 0, dz));
        if (ust && ust.name !== 'air' && ust.name !== 'cave_air') satir.push('#ef4444');
        else if (!b || b.name === 'air') satir.push('#090b10');
        else if (b.name.includes('diamond')) satir.push('#38bdf8');
        else if (b.name.includes('emerald')) satir.push('#22c55e');
        else if (b.name.includes('gold')) satir.push('#facc15');
        else if (b.name.includes('iron')) satir.push('#e2e8f0');
        else if (b.name.includes('pink') || b.name.includes('magenta')) satir.push('#ec4899');
        else if (b.name.includes('blue')) satir.push('#3b82f6');
        else satir.push('#475569');
      }
      bloklar.push(satir);
    }
    for (const [ad, pl] of Object.entries(bot.players || {})) {
      if (ad !== bot.username && pl.entity) {
        oyuncular.push({ ad, dx: Math.round(pl.entity.position.x - p.x), dz: Math.round(pl.entity.position.z - p.z) });
      }
    }
  }
  res.json({ aktif: botSunucuda, durum: sonDurum, konum, can, yemek, oyuncular, bloklar, yon, mesajlar: sonMesajlar });
});
app.get('/', (req, res) => {
  const durumRenk = botSunucuda ? "#4ade80" : "#f59e0b";
  const durumYazi = botSunucuda ? "🟢 Sunucuda Aktif" : "🟡 " + sonDurum;
  const bilgi = req.query.msg === 'ok' ? '<div style="color:#4ade80;font-size:0.85rem;margin-bottom:8px;">✅ İşlem başarılı!</div>' : (req.query.msg === 'err' ? '<div style="color:#f87171;font-size:0.85rem;margin-bottom:8px;">❌ Hatalı şifre veya işlem geçersiz!</div>' : '');

  const html = [
    '<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<title>KEKMCBOT | Canlı Durum Paneli</title>',
    '<style>*{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",system-ui,sans-serif}body{background:#0d0f14;color:#f1f5f9;padding:20px;display:flex;justify-content:center;align-items:center;min-height:100vh}.panel{max-width:650px;width:100%;background:#151922;border:1px solid #252c3d;border-radius:16px;padding:28px;box-shadow:0 10px 30px rgba(0,0,0,0.4)}h1{color:#f59e0b;font-size:2rem;margin-bottom:6px;text-align:center}.alt-baslik{text-align:center;color:#94a3b8;margin-bottom:22px;font-size:0.95rem}.durum-kutusu{background:#1c2230;border-left:4px solid ' + durumRenk + ';padding:14px 18px;border-radius:10px;margin-bottom:20px;font-weight:bold;font-size:1.05rem;color:' + durumRenk + '}.bilgi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:20px}.kutu{background:#1c2230;padding:14px;border-radius:10px;border:1px solid #2d364c}.etiket{color:#94a3b8;font-size:0.85rem;display:block;margin-bottom:4px}.deger{color:#fff;font-weight:bold;font-size:1rem}h2{color:#f59e0b;font-size:1.15rem;margin-bottom:10px}.butonlar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}.btn{flex:1;text-align:center;padding:12px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:0.95rem}.btn-dc{background:#5865F2;color:#fff}.btn-site{background:#f59e0b;color:#000}.canli-ekran{background:#0d0f14;border:1px solid #2d364c;border-radius:10px;padding:12px;margin-bottom:16px;font-family:monospace;font-size:0.85rem;color:#94a3b8;max-height:170px;overflow-y:auto}.kurucu-kutu{background:#1c2230;padding:14px;border-radius:10px;border:1px solid #2d364c;margin-bottom:12px}.kurucu-form{display:flex;gap:8px;flex-wrap:wrap}.kurucu-form input,.yon-input{flex:1;min-width:130px;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#0d0f14;color:#fff;font-size:0.88rem}.kurucu-form button,.yon-btn{padding:10px;border:none;border-radius:8px;background:#f59e0b;color:#000;font-weight:bold;cursor:pointer;font-size:0.88rem}.yon-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:280px;margin:10px auto 0}.alt-not{text-align:center;color:#64748b;font-size:0.8rem;margin-top:16px}</style></head>',
    '<body><div class="panel"><h1>🤖 KEKMCBOT</h1><p class="alt-baslik">KEKMC 7/24 AFK, Bilgilendirme ve Yetki Sistemi</p>',
    '<div class="durum-kutusu">' + durumYazi + '</div>',
    '<div class="bilgi-grid"><div class="kutu"><span class="etiket">Sunucu IP Adresi</span><span class="deger">' + AYARLAR.serverHost + '</span></div><div class="kutu"><span class="etiket">Sürüm & Altyapı</span><span class="deger">Java 1.21.11 (Fabric)</span></div><div class="kutu"><span class="etiket">Bot Konum & Durum</span><span class="deger" id="konum-bilgi">Yükleniyor...</span></div><div class="kutu"><span class="etiket">Kesintisiz Çalışma Süresi</span><span class="deger">' + calismaSuresi() + '</span></div></div>',
    '<h2>📺 Canlı Bot Ekranı (3D DOOM Görünümü) & Sohbet</h2>',
    '<div style="text-align:center;margin-bottom:10px;"><canvas id="doom" width="320" height="180" style="border:2px solid #f59e0b;border-radius:10px;background:#090b10;width:100%;max-width:360px;"></canvas><div style="font-size:0.75rem;color:#94a3b8;margin-top:4px;">🎮 Birinci Şahıs 3D Görünüm | Sol/Sağ Bak ile Etrafı Gez</div></div>',
    '<div class="canli-ekran" id="canli-sohbet">Canlı veriler bekleniyor...</div>',
    '<div class="kurucu-kutu" style="text-align:center;"><div style="margin-bottom:8px;color:#f59e0b;font-weight:bold;">🎮 Bot Uzaktan Kontrol & Bağlantı</div><input type="password" id="yon-sifre" class="yon-input" placeholder="Kurucu Şifresi"><div style="display:flex;gap:8px;max-width:280px;margin:8px auto 0;"><button type="button" class="yon-btn" style="flex:1;background:#22c55e;color:#fff;" onclick="baglanti(\'gir\')">🟢 Sunucuya Sok</button><button type="button" class="yon-btn" style="flex:1;background:#ef4444;color:#fff;" onclick="baglanti(\'cik\')">🔴 Sunucudan Çıkart</button></div><div class="yon-grid"><button type="button" class="yon-btn" onclick="yon(\'soladon\')">↺ Sol Bak</button><button type="button" class="yon-btn" onclick="yon(\'ileri\')">⬆️ İleri</button><button type="button" class="yon-btn" onclick="yon(\'sagadon\')">↻ Sağ Bak</button><button type="button" class="yon-btn" onclick="yon(\'sol\')">⬅️ Sol</button><button type="button" class="yon-btn" onclick="yon(\'zipla\')">🦘 Zıpla</button><button type="button" class="yon-btn" onclick="yon(\'sag\')">➡️ Sağ</button><button type="button" class="yon-btn" onclick="yon(\'egil\')">⬇️ Eğil</button><button type="button" class="yon-btn" onclick="yon(\'geri\')">⬇️ Geri</button><button type="button" class="yon-btn" onclick="yon(\'dur\')" style="background:#ef4444;color:#fff;">⏹ Dur</button></div></div>',
    '<div class="kurucu-kutu">' + bilgi + '<form class="kurucu-form" method="POST" action="/komut"><input type="password" name="sifre" placeholder="Şifre" required><input type="text" name="komut" placeholder="Bota yazdırılacak komut/mesaj..." required><button type="submit">Gönder</button></form></div>',
    '<div class="butonlar"><a class="btn btn-dc" href="' + AYARLAR.dcLink + '" target="_blank">Discord Sunucusu</a><a class="btn btn-site" href="' + AYARLAR.siteLink + '" target="_blank">KEKMC Web Sitesi</a></div>',
    '<p class="alt-not">KEKMC Yönetim Paneli</p></div>',
    '<script>function cizDoom(d){const cv=document.getElementById("doom"),ctx=cv.getContext("2d"),W=cv.width,H=cv.height;ctx.fillStyle="#1e293b";ctx.fillRect(0,0,W,H/2);ctx.fillStyle="#334155";ctx.fillRect(0,H/2,W,H/2);if(!d.bloklar||!d.bloklar.length)return;const dirX=-Math.sin(d.yon),dirZ=-Math.cos(d.yon),plX=-dirZ*0.66,plZ=dirX*0.66;for(let x=0;x<W;x+=2){const camX=2*x/W-1,rX=dirX+plX*camX,rZ=dirZ+plZ*camX;let mX=7,mZ=7,sDX=Math.abs(1/(rX||0.0001)),sDZ=Math.abs(1/(rZ||0.0001)),stX=rX<0?-1:1,stZ=rZ<0?-1:1,sdX=0.5*sDX,sdZ=0.5*sDZ,hit=0,side=0;while(!hit&&mX>=0&&mX<15&&mZ>=0&&mZ<15){if(sdX<sdZ){sdX+=sDX;mX+=stX;side=0;}else{sdZ+=sDZ;mZ+=stZ;side=1;}if(mX>=0&&mX<15&&mZ>=0&&mZ<15&&d.bloklar[mX][mZ]==="#ef4444")hit=1;}if(hit){const dist=side===0?(sdX-sDX):(sdZ-sDZ),lh=Math.min(H,Math.floor(H/(dist||0.1))),golge=Math.max(40,220-dist*22);ctx.fillStyle=side===1?"rgb("+(golge*0.7)+",60,140)":"rgb("+golge+",90,190)";ctx.fillRect(x,(H-lh)/2,2,lh);}}d.oyuncular.forEach(o=>{const rx=o.dx,rz=o.dz,inv=1/(plX*dirZ-dirX*plZ),tx=inv*(dirZ*rx-dirX*rz),tz=inv*(-plZ*rx+plX*rz);if(tz>0.2){const sx=Math.floor((W/2)*(1+tx/tz)),sh=Math.min(H,Math.floor(H/tz));ctx.fillStyle="#38bdf8";ctx.fillRect(sx-sh/4,(H-sh)/2,sh/2,sh);ctx.fillStyle="#fff";ctx.font="10px sans-serif";ctx.fillText(o.ad,sx-15,(H-sh)/2-4);}});}setInterval(()=>{fetch("/canli").then(r=>r.json()).then(d=>{document.getElementById("konum-bilgi").innerText=d.konum+" | ❤️"+d.can+" | Aktif: "+(d.oyuncular.length+1);document.getElementById("canli-sohbet").innerHTML=d.mesajlar.length?d.mesajlar.join("<br>"):"Henüz mesaj yok...";cizDoom(d);})},1000);function yon(h){const s=document.getElementById("yon-sifre").value||document.querySelector("input[name=sifre]").value;fetch("/hareket",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"sifre="+encodeURIComponent(s)+"&yon="+h}).then(r=>{if(!r.ok)alert("Hatalı şifre veya bot çevrimdışı!");});}function baglanti(islem){const s=document.getElementById("yon-sifre").value||document.querySelector("input[name=sifre]").value;fetch("/baglanti",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"sifre="+encodeURIComponent(s)+"&islem="+islem}).then(r=>{if(r.ok)location.href="/?msg=ok";else alert("Hatalı şifre!");});}</script>',
    '</body></html>'
  ].join('');
  res.send(html);
});
app.post('/baglanti', (req, res) => {
  const { sifre, islem } = req.body;
  if (sifre !== ADMIN_SIFRE) return res.sendStatus(403);
  if (islem === 'cik') {
    manuelDurduruldu = true;
    sonDurum = "Yönetici tarafından çıkarıldı";
    logEkle("Bot yönetici komutuyla sunucudan çıkarıldı.");
    if (bot) { bot.quit(); bot = undefined; }
    botSunucuda = false;
    return res.sendStatus(200);
  }
  if (islem === 'gir') {
    manuelDurduruldu = false;
    reconnectAttempts = 0;
    sonDurum = "Sunucuya bağlanılıyor...";
    logEkle("Bot sunucuya sokuluyor...");
    if (!bot) createBot();
    return res.sendStatus(200);
  }
  return res.sendStatus(400);
});

app.post('/komut', (req, res) => {
  const { sifre, komut } = req.body;
  if (sifre === ADMIN_SIFRE && bot && komut) {
    bot.chat(komut.trim());
    logEkle('[UZAKTAN KOMUT] ' + komut.trim());
    return res.redirect('/?msg=ok');
  }
  return res.redirect('/?msg=err');
});

app.post('/hareket', (req, res) => {
  const { sifre, yon } = req.body;
  if (sifre !== ADMIN_SIFRE || !bot || !botSunucuda) return res.sendStatus(403);
  if (yon === 'dur') { bot.clearControlStates(); return res.sendStatus(200); }
  if (yon === 'egil') { bot.setControlState('sneak', !bot.getControlState('sneak')); return res.sendStatus(200); }
  if (yon === 'soladon') { bot.look(bot.entity.yaw + 0.5, bot.entity.pitch, true); return res.sendStatus(200); }
  if (yon === 'sagadon') { bot.look(bot.entity.yaw - 0.5, bot.entity.pitch, true); return res.sendStatus(200); }
  const tuslar = { ileri: 'forward', geri: 'back', sol: 'left', sag: 'right', zipla: 'jump' };
  const t = tuslar[yon];
  if (t) {
    bot.setControlState('sneak', false);
    bot.setControlState(t, true);
    setTimeout(() => { if (bot && bot.entity) bot.setControlState(t, false); }, 700);
  }
  return res.sendStatus(200);
});

app.listen(process.env.PORT || 3000, () => {
  console.log('🌐 Web sunucusu başlatıldı.');
});

function boxpvpKorumaBaslat(currentBot) {
  clearInterval(boxpvpKorumaTimer);
  boxpvpKorumaTimer = setInterval(() => {
    if (bot !== currentBot) return;
    try {
      currentBot.chat('/execute in minecraft:boxpvp run effect give @a[x=-100,y=103,z=-100,dx=200,dy=30,dz=200] minecraft:weakness 2 255 true');
      currentBot.chat('/execute in minecraft:boxpvp run effect give @a[x=-100,y=103,z=-100,dx=200,dy=30,dz=200] minecraft:resistance 2 255 true');
    } catch (e) {}
  }, 2000);
}

function createBot() {
  if (manuelDurduruldu) return;
  const currentBot = mineflayer.createBot({
    host: AYARLAR.serverHost,
    port: AYARLAR.serverPort,
    username: AYARLAR.botUsername,
    auth: 'offline',
    version: "1.21.11",
    viewDistance: AYARLAR.botChunk
  });

  bot = currentBot;

  currentBot.on('login', () => {
    if (bot !== currentBot) return;
    botSunucuda = true;
    sonDurum = "Sunucuda Aktif";
    reconnectAttempts = 0;
    logEkle('Bot sunucuya giriş yaptı.');
  });

  currentBot.on('spawn', () => {
    if (bot !== currentBot) return;
    botSunucuda = true;
    sonDurum = "Sunucuda Aktif";
    reconnectAttempts = 0;
    currentBot.setControlState('sneak', true);
    boxpvpKorumaBaslat(currentBot);

    clearInterval(antiAfkTimer);
    antiAfkTimer = setInterval(() => {
      if (bot !== currentBot || !currentBot.entity) return;
      currentBot.setControlState('jump', true);
      setTimeout(() => {
        if (bot === currentBot && currentBot.entity) currentBot.setControlState('jump', false);
      }, 500);
    }, 15000);
  });
  currentBot.on('chat', (username, message) => {
    if (bot !== currentBot || username === currentBot.username) return;
    botSunucuda = true;
    sonDurum = "Sunucuda Aktif";
    logEkle(username + ': ' + message);

    const temizMesaj = message.trim();
    const parcalar = temizMesaj.split(/\s+/);
    const mesajKucuk = temizMesaj.toLowerCase();

    if (username === YETKILI_OYUNCU) {
      if (mesajKucuk === 'boxpvp koruma kur') {
        currentBot.chat('/execute in minecraft:boxpvp run gamerule pvp true');
        boxpvpKorumaBaslat(currentBot);
        setTimeout(() => { if (bot === currentBot) currentBot.chat('✅ Emrin olur kral! BoxPVP üst kat güvenli alan koruması aktif edildi.'); }, 800);
        return;
      }

      if (mesajKucuk === 'tuccar cagir') {
        const tuccarKomut = '/execute at ' + YETKILI_OYUNCU + ' run summon minecraft:villager ~ ~ ~ {NoAI:1b,Invulnerable:1b,Silent:1b,PersistenceRequired:1b,CustomName:\'{"text":"★ KEKMC Maden Tüccarı ★","color":"gold","bold":true}\',CustomNameVisible:1b,VillagerData:{profession:"minecraft:weaponsmith",level:5,type:"minecraft:plains"},Offers:{Recipes:[{buy:{id:"minecraft:iron_block",count:16},sell:{id:"minecraft:iron_sword",count:1,components:{"minecraft:enchantments":{"minecraft:sharpness":2}}},maxUses:99999},{buy:{id:"minecraft:gold_block",count:16},sell:{id:"minecraft:diamond_sword",count:1,components:{"minecraft:enchantments":{"minecraft:sharpness":3}}},maxUses:99999},{buy:{id:"minecraft:diamond_block",count:16},sell:{id:"minecraft:diamond_chestplate",count:1,components:{"minecraft:enchantments":{"minecraft:protection":3}}},maxUses:99999},{buy:{id:"minecraft:emerald_block",count:16},sell:{id:"minecraft:netherite_sword",count:1,components:{"minecraft:enchantments":{"minecraft:sharpness":4}}},maxUses:99999},{buy:{id:"minecraft:emerald_block",count:32},sell:{id:"minecraft:golden_apple",count:4},maxUses:99999}]}}';
        currentBot.chat(tuccarKomut);
        setTimeout(() => { if (bot === currentBot) currentBot.chat('✅ Tam yanına KEKMC Maden Tüccarı çağırıldı patron!'); }, 800);
        return;
      }

      if (mesajKucuk === 'tuccar sil') {
        currentBot.chat('/execute at ' + YETKILI_OYUNCU + ' run kill @e[type=minecraft:villager,distance=..10]');
        setTimeout(() => { if (bot === currentBot) currentBot.chat('✅ Yanındaki tüccar kaldırıldı kral!'); }, 800);
        return;
      }

      const gruplar = ['vip', 'mvip', 'avip', 'kekvip', 'youtuber', 'medya', 'admin'];
      if (parcalar.length >= 3) {
        const grup = parcalar.at(0).toLowerCase();
        const komut = parcalar.at(1).toLowerCase();
        const hedefOyuncu = parcalar.at(2);
        if (gruplar.includes(grup) && komut === 'ver') {
          currentBot.chat('/lp user ' + hedefOyuncu + ' parent set ' + grup);
          setTimeout(() => {
            if (bot === currentBot && currentBot.entity) {
              currentBot.chat('✅ Emrin olur kral! ' + hedefOyuncu + ' dostumuza ' + grup.toUpperCase() + ' yetkisi verildi!');
            }
          }, 800);
          return;
        }
      }
    }

    const simdi = Date.now();
    if (simdi - sonCevapZamani < 3000) return;

    if (username === YETKILI_OYUNCU) {
      for (const [anahtar, cevap] of Object.entries(AYARLAR.kurucuCevaplar)) {
        if (mesajKucuk === anahtar || mesajKucuk.includes(anahtar)) {
          sonCevapZamani = simdi;
          setTimeout(() => {
            if (bot === currentBot) currentBot.chat(cevap);
          }, 800);
          return;
        }
      }
    }

    for (const [anahtar, cevap] of Object.entries(AYARLAR.cevaplar)) {
      if (mesajKucuk.includes(anahtar.toLowerCase())) {
        sonCevapZamani = simdi;
        setTimeout(() => {
          if (bot === currentBot) currentBot.chat(cevap);
        }, 1000);
        break;
      }
    }
  });

  currentBot.on('kicked', () => {
    if (bot !== currentBot) return;
    botSunucuda = false;
    sonDurum = "Sunucudan atıldı, tekrar bağlanıyor...";
    logEkle('Bot sunucudan atıldı.');
  });

  currentBot.on('error', () => {
    if (bot !== currentBot) return;
    botSunucuda = false;
    sonDurum = "Bağlantı bekleniyor (Sunucu kapalı olabilir)";
  });

  currentBot.on('end', () => {
    if (bot !== currentBot) return;
    botSunucuda = false;
    clearInterval(antiAfkTimer);
    clearInterval(boxpvpKorumaTimer);
    bot = undefined;
    if (manuelDurduruldu) {
      sonDurum = "Yönetici tarafından çıkarıldı";
      return;
    }
    sonDurum = "Yeniden bağlanılıyor...";
    const delay = Math.min(5000 * 2 ** reconnectAttempts, 60000);
    reconnectAttempts += 1;
    setTimeout(createBot, delay);
  });
}

createBot();
