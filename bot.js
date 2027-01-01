const mineflayer = require('mineflayer');
const express = require('express');

const YETKILI_OYUNCU = "Mirac237824";
const ADMIN_SIFRE = process.env.BOT_SIFRE || "kekmc2027";

const AYARLAR = {
  serverHost: "kekmc.mcsh.gg",
  serverPort: 25565,
  botUsername: "KEKMCBOT",
  botChunk: 1,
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
    "discord": "Resmi Discord sunucumuz: https://discord.gg",
    "dc": "Resmi Discord sunucumuz: https://discord.gg",
    "kural": "Kurallar: Saygı kurallarını aşmamak, tamamen CAPS (büyük harf) yazmamak ve harf uzatmamak!",
    "vip": "VIP, AVIP ve MVIP almak veya bilgi için Discord sunucumuza gelebilirsin: https://discord.gg",
    "oyun": "Sunucumuzda ASMP (Aktif), Prison, MMORPG, Skyblock ve BoxPVP oyun modları bulunmaktadır.",
    "yardım": "Komutlar için /help yazabilir veya Discord'dan yetkililere ulaşabilirsin.",
    "merhaba": "Merhaba! KEKMC sunucusuna hoş geldin!",
    "selam": "Aleykümselam, KEKMC'ye hoş geldin!",
    "sa": "Aleykümselam, KEKMC'ye hoş geldin!"
  }
};

let bot, botSunucuda = false, sonDurum = "Sunucuya bağlanılıyor...", baslangicZamani = Date.now(), reconnectAttempts = 0, antiAfkTimer, boxpvpKorumaTimer, sonCevapZamani = 0;

function calismaSuresi() {
  const toplamSaniye = Math.floor((Date.now() - baslangicZamani) / 1000);
  const saat = Math.floor(toplamSaniye / 3600);
  const dakika = Math.floor((toplamSaniye % 3600) / 60);
  const saniye = toplamSaniye % 60;
  return saat + " saat, " + dakika + " dakika, " + saniye + " saniye";
}

const app = express();
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  const durumRenk = botSunucuda ? "#4ade80" : "#f59e0b";
  const durumYazi = botSunucuda ? "🟢 Sunucuda Aktif" : "🟡 " + sonDurum;
  const bilgi = req.query.msg === 'ok' ? '<div style="color:#4ade80;font-size:0.85rem;margin-bottom:8px;">✅ Komut gönderildi!</div>' : (req.query.msg === 'err' ? '<div style="color:#f87171;font-size:0.85rem;margin-bottom:8px;">❌ Hatalı şifre veya bot çevrimdışı!</div>' : '');

  const html = [
    '<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<title>KEKMCBOT | Canlı Durum Paneli</title>',
    '<style>*{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",system-ui,sans-serif}body{background:#0d0f14;color:#f1f5f9;padding:20px;display:flex;justify-content:center;align-items:center;min-height:100vh}.panel{max-width:650px;width:100%;background:#151922;border:1px solid #252c3d;border-radius:16px;padding:28px;box-shadow:0 10px 30px rgba(0,0,0,0.4)}h1{color:#f59e0b;font-size:2rem;margin-bottom:6px;text-align:center}.alt-baslik{text-align:center;color:#94a3b8;margin-bottom:22px;font-size:0.95rem}.durum-kutusu{background:#1c2230;border-left:4px solid ' + durumRenk + ';padding:14px 18px;border-radius:10px;margin-bottom:20px;font-weight:bold;font-size:1.05rem;color:' + durumRenk + '}.bilgi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:20px}.kutu{background:#1c2230;padding:14px;border-radius:10px;border:1px solid #2d364c}.etiket{color:#94a3b8;font-size:0.85rem;display:block;margin-bottom:4px}.deger{color:#fff;font-weight:bold;font-size:1rem}h2{color:#f59e0b;font-size:1.15rem;margin-bottom:10px}ul{list-style:none;background:#1c2230;padding:16px;border-radius:10px;border:1px solid #2d364c;margin-bottom:20px}li{padding:6px 0;border-bottom:1px solid #283044;font-size:0.92rem;color:#cbd5e1}li:last-child{border-bottom:none}code{background:#0d0f14;color:#fbbf24;padding:2px 6px;border-radius:5px}.butonlar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}.btn{flex:1;text-align:center;padding:12px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:0.95rem}.btn-dc{background:#5865F2;color:#fff}.btn-site{background:#f59e0b;color:#000}.kurucu-kutu{background:#1c2230;padding:14px;border-radius:10px;border:1px solid #2d364c}.kurucu-form{display:flex;gap:8px;flex-wrap:wrap}.kurucu-form input{flex:1;min-width:130px;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#0d0f14;color:#fff;font-size:0.88rem}.kurucu-form button{padding:8px 16px;border:none;border-radius:8px;background:#f59e0b;color:#000;font-weight:bold;cursor:pointer;font-size:0.88rem}.alt-not{text-align:center;color:#64748b;font-size:0.8rem;margin-top:16px}</style></head>',
    '<body><div class="panel"><h1>🤖 KEKMCBOT</h1><p class="alt-baslik">KEKMC 7/24 AFK, Bilgilendirme ve Yetki Sistemi</p>',
    '<div class="durum-kutusu">' + durumYazi + '</div>',
    '<div class="bilgi-grid"><div class="kutu"><span class="etiket">Sunucu IP Adresi</span><span class="deger">' + AYARLAR.serverHost + '</span></div><div class="kutu"><span class="etiket">Sürüm & Altyapı</span><span class="deger">Java 1.21.11 (Fabric)</span></div><div class="kutu"><span class="etiket">Bot Kullanıcı Adı</span><span class="deger">' + AYARLAR.botUsername + '</span></div><div class="kutu"><span class="etiket">Kesintisiz Çalışma Süresi</span><span class="deger">' + calismaSuresi() + '</span></div></div>',
    '<h2>⚡ Aktif Özellikler & Komutlar</h2><ul><li><strong>Otomatik VIP Verme (Sadece ' + YETKILI_OYUNCU + '):</strong> <code>vip ver</code>, <code>avip ver</code>, <code>mvip ver</code></li><li><strong>BoxPVP Otomasyonu (Sadece ' + YETKILI_OYUNCU + '):</strong> <code>boxpvp koruma kur</code>, <code>tuccar cagir</code>, <code>tuccar sil</code></li><li><strong>Kurucu Özel Sohbet:</strong> <code>sa</code>, <code>naber</code>, <code>bot</code> gibi mesajlara samimi yanıtlar</li><li><strong>Oyuncu Bilgilendirmeleri:</strong> <code>ip</code>, <code>sürüm</code>, <code>discord</code>, <code>kural</code>, <code>vip</code>, <code>oyun</code></li></ul>',
    '<div class="butonlar"><a class="btn btn-dc" href="https://discord.gg" target="_blank">Discord Sunucusu</a><a class="btn btn-site" href="https://netlify.app" target="_blank">KEKMC Web Sitesi</a></div>',
    '<div class="kurucu-kutu">' + bilgi + '<form class="kurucu-form" method="POST" action="/komut"><input type="password" name="sifre" placeholder="Şifre" required><input type="text" name="komut" placeholder="Bota yazdırılacak komut/mesaj..." required><button type="submit">Gönder</button></form></div>',
    '<p class="alt-not">KEKMC Yönetim Paneli</p></div></body></html>'
  ].join('');
  res.send(html);
});

app.post('/komut', (req, res) => {
  const { sifre, komut } = req.body;
  if (sifre === ADMIN_SIFRE && bot && botSunucuda && komut) {
    bot.chat(komut.trim());
    return res.redirect('/?msg=ok');
  }
  return res.redirect('/?msg=err');
});

app.listen(process.env.PORT || 3000, () => {
  console.log('🌐 Web sunucusu başlatıldı.');
});

function boxpvpKorumaBaslat(currentBot) {
  clearInterval(boxpvpKorumaTimer);
  boxpvpKorumaTimer = setInterval(() => {
    if (bot !== currentBot || !currentBot.entity) return;
    currentBot.chat('/execute in melius-worldmanager:boxpvp run effect give @a[y=104,dy=30] minecraft:weakness 2 255 true');
    currentBot.chat('/execute in melius-worldmanager:boxpvp run effect give @a[y=104,dy=30] minecraft:resistance 2 255 true');
  }, 1500);
}

function createBot() {
  const currentBot = mineflayer.createBot({
    host: AYARLAR.serverHost,
    port: AYARLAR.serverPort,
    username: AYARLAR.botUsername,
    auth: 'offline',
    version: false,
    viewDistance: AYARLAR.botChunk
  });

  bot = currentBot;

  currentBot.on('spawn', () => {
    botSunucuda = true;
    sonDurum = "Sunucuda Aktif";
    reconnectAttempts = 0;
    console.log('✅ ' + AYARLAR.botUsername + ' sunucuya giriş yaptı!');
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
    if (username === currentBot.username) return;
    const temizMesaj = message.trim();
    const parcalar = temizMesaj.split(/\s+/);
    const mesajKucuk = temizMesaj.toLowerCase();

    if (username === YETKILI_OYUNCU) {
      if (mesajKucuk === 'boxpvp koruma kur') {
        currentBot.chat('/execute in melius-worldmanager:boxpvp run gamerule pvp true');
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

      if (parcalar.length >= 3) {
        const grup = parcalar.at(0).toLowerCase();
        const komut = parcalar.at(1).toLowerCase();
        const hedefOyuncu = parcalar.at(2);
        if ((grup === 'vip' || grup === 'avip' || grup === 'mvip') && komut === 'ver') {
          currentBot.chat('/lp user ' + hedefOyuncu + ' parent set ' + grup);
          setTimeout(() => {
            if (bot === currentBot && currentBot.entity) {
              currentBot.chat('✅ Emrin olur kral! ' + hedefOyuncu + ' adlı oyuncuya ' + grup.toUpperCase() + ' yetkisi verildi!');
            }
          }, 800);
          return;
        }
      }
    }

    const simdi = Date.now();
    if (simdi - sonCevapZamani < 2500) return;

    if (username === YETKILI_OYUNCU) {
      for (const [anahtar, cevap] of Object.entries(AYARLAR.kurucuCevaplar)) {
        if (mesajKucuk === anahtar || mesajKucuk.includes(anahtar)) {
          sonCevapZamani = simdi;
          setTimeout(() => {
            if (bot === currentBot && currentBot.entity) currentBot.chat(cevap);
          }, 800);
          return;
        }
      }
    }

    for (const [anahtar, cevap] of Object.entries(AYARLAR.cevaplar)) {
      if (mesajKucuk.includes(anahtar.toLowerCase())) {
        sonCevapZamani = simdi;
        setTimeout(() => {
          if (bot === currentBot && currentBot.entity) currentBot.chat(cevap);
        }, 1000);
        break;
      }
    }
  });

  currentBot.on('kicked', (reason) => {
    botSunucuda = false;
    sonDurum = "Sunucudan atıldı, tekrar bağlanıyor...";
    console.log('🚫 Sunucudan atıldı:', reason);
  });

  currentBot.on('error', (err) => {
    botSunucuda = false;
    sonDurum = "Bağlantı bekleniyor (Sunucu kapalı olabilir)";
    console.error('⚠️ Hata:', err.message);
  });

  currentBot.on('end', () => {
    botSunucuda = false;
    sonDurum = "Yeniden bağlanılıyor...";
    clearInterval(antiAfkTimer);
    clearInterval(boxpvpKorumaTimer);
    if (bot === currentBot) bot = undefined;
    console.log('⛔️ Bağlantı kesildi, yeniden bağlanılıyor...');
    const delay = Math.min(5000 * 2 ** reconnectAttempts, 60000);
    reconnectAttempts += 1;
    setTimeout(createBot, delay);
  });
}

createBot();

