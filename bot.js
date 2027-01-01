const mineflayer = require('mineflayer');
const express = require('express');

const YETKILI_OYUNCU = "Mirac237824";

const AYARLAR = {
  serverHost: "kekmc.mcsh.gg",
  serverPort: 25565,
  botUsername: "KEKMCBOT",
  botChunk: 1,
  kurucuCevaplar: {
    "sa": ["As kral hos geldin, sunucu sana emanet!", "Aleykumselam buyuk patron, hos geldin!", "As kurucum, her sey kontrolum altinda."],
    "selam": ["Aleykumselam patron, nasil gidiyor?", "Selamlar kral, sunucu seninle canlandi!", "Hos geldin kurucum, emirlerini bekliyorum!"],
    "merhaba": ["Merhaba kurucum, yine ortaligi yakiyorsun!", "Merhaba patron! Bugun ne yenilikler yapiyoruz?"],
    "naber": ["Iyidir kral, 7/24 nobetteyim. Senden naber?", "Bomba gibiyim patron, sunucuyu bekliyorum. Senden naber?"],
    "nasilsin": ["Sen sunucuya girince daha iyi oldum patron! Sen nasilsin?", "Keyfim yerinde kral! Senden naber?"],
    "bot": ["Efendim kurucum, bir istegin mi var?", "Emret patron, dinliyorum seni!", "Buradayim kral, bir emrin mi var?"],
    "adamsin": ["O senin kralligin patron, eyvallah!", "Senin yaninda lafimiz mi olur kurucum!"],
    "eyvallah": ["Ne demek patron, gorevimiz her zaman!", "Lafi bile olmaz kral, her zaman yanindayım."],
    "gorusuruz": ["Gorusuruz kral, gozum sunucuda merak etme!", "Allah'a emanet patron, ben nobete devam ediyorum!"],
    "bb": ["Gorusuruz kurucum, kendine iyi bak!", "Iyi dinlenmeler patron, sunucu emin ellerde!"]
  },
  cevaplar: {
    "ip": "Buyur dostum, sunucu IP adresimiz: kekmc.mcsh.gg",
    "surum": "Sunucumuz Java 1.21.11 Fabric surumunde calisiyor!",
    "discord": "Discord sunucumuz: https://discord.gg",
    "dc": "Resmi Discord sunucumuz: https://discord.gg",
    "kural": "Saygiyi bozmuyoruz, CAPS yazmiyoruz ve harf uzatmiyoruz. Iyi eglenceler!",
    "vip": "VIP, MVIP, AVIP ve KEKVIP ayricaliklari icin Discord sunucumuza bekleriz: https://discord.gg",
    "oyun": "Sunucumuzda ASMP ve BoxPVP aktif; Prison, MMORPG ve Skyblock cok yakinda!",
    "yardim": "Takildigin bir yer olursa /help yazabilir veya Discord'dan ulasabilirsin!",
    "merhaba": "Merhaba, KEKMC ailesine hos geldin! Keyifli oyunlar.",
    "selam": "Aleykumselam dostum, KEKMC'ye hos geldin!",
    "sa": "Aleykumselam kral, KEKMC'ye hos geldin!"
  }
};

const RASTGELE_KARSILAMA = [
  "Aramiza hos geldin {oyuncu}! Keyifli oyunlar dilerim.",
  "Selam {oyuncu}, KEKMC'ye hos geldin! Bir seye ihtiyacin olursa buradayim.",
  "Vay kimler gelmis! Hos geldin {oyuncu}, iyi eglenceler!"
];

let bot, botSunucuda = false, sonDurum = "Sunucuya baglaniliyor...", baslangicZamani = Date.now(), reconnectAttempts = 0, antiAfkTimer, sonCevapZamani = 0;

function rastgeleSec(liste) { return liste.at(Math.floor(Math.random() * liste.length)); }
function calismaSuresi() {
  const s = Math.floor((Date.now() - baslangicZamani) / 1000);
  return Math.floor(s / 3600) + " saat, " + Math.floor((s % 3600) / 60) + " dakika, " + (s % 60) + " saniye";
}
const app = express();
app.get('/', (req, res) => {
  const r = botSunucuda ? "#4ade80" : "#f59e0b";
  const y = botSunucuda ? "Sunucuda Aktif" : sonDurum;
  res.send('<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><meta http-equiv="refresh" content="15"><title>KEKMCBOT</title><style>body{background:#0d0f14;color:#f1f5f9;font-family:sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}.panel{max-width:600px;width:100%;background:#151922;border:1px solid #252c3d;border-radius:16px;padding:24px}h1{color:#f59e0b;text-align:center}.durum{background:#1c2230;border-left:4px solid ' + r + ';padding:14px;border-radius:8px;margin:16px 0;color:' + r + ';font-weight:bold}.kutu{background:#1c2230;padding:12px;border-radius:8px;margin-bottom:8px}</style></head><body><div class="panel"><h1>KEKMCBOT</h1><div class="durum">' + y + '</div><div class="kutu">IP: ' + AYARLAR.serverHost + ' | Surum: 1.21.11 Fabric</div><div class="kutu">Calisma Suresi: ' + calismaSuresi() + '</div></div></body></html>');
});
app.listen(process.env.PORT || 3000);

function createBot() {
  const currentBot = mineflayer.createBot({ host: AYARLAR.serverHost, port: AYARLAR.serverPort, username: AYARLAR.botUsername, auth: 'offline', version: false, viewDistance: AYARLAR.botChunk });
  bot = currentBot;

  currentBot.on('spawn', () => {
    botSunucuda = true; sonDurum = "Sunucuda Aktif"; reconnectAttempts = 0;
    currentBot.setControlState('sneak', true);
    clearInterval(antiAfkTimer);
    antiAfkTimer = setInterval(() => {
      if (bot !== currentBot || !currentBot.entity) return;
      currentBot.setControlState('jump', true);
      setTimeout(() => { if (bot === currentBot && currentBot.entity) currentBot.setControlState('jump', false); }, 500);
    }, 15000);
  });

  currentBot.on('playerJoined', (player) => {
    if (!botSunucuda || player.username === currentBot.username) return;
    setTimeout(() => {
      if (bot !== currentBot || !currentBot.entity) return;
      if (player.username === YETKILI_OYUNCU) currentBot.chat('Buyuk patron ' + YETKILI_OYUNCU + ' sunucuya giris yapti, hos geldin kral!');
      else currentBot.chat(rastgeleSec(RASTGELE_KARSILAMA).replace("{oyuncu}", player.username));
    }, 1500);
  });

  currentBot.on('chat', (username, message) => {
    if (username === currentBot.username) return;
    const temiz = message.trim(), parcalar = temiz.split(/\s+/), kucuk = temiz.toLowerCase();
    const gruplar = ['vip', 'mvip', 'avip', 'kekvip', 'youtuber', 'medya', 'admin'];
    if (username === YETKILI_OYUNCU && parcalar.length >= 3 && gruplar.includes(parcalar.at(0).toLowerCase()) && parcalar.at(1).toLowerCase() === 'ver') {
      const g = parcalar.at(0).toLowerCase(), h = parcalar.at(2);
      currentBot.chat('/lp user ' + h + ' parent set ' + g);
      setTimeout(() => { if (bot === currentBot && currentBot.entity) currentBot.chat('Emrin olur kral! ' + h + ' dostumuza ' + g.toUpperCase() + ' rutbesi verildi!'); }, 800);
      return;
    }
    const simdi = Date.now();
    if (simdi - sonCevapZamani < 2500) return;
    if (username === YETKILI_OYUNCU) {
      for (const [k, v] of Object.entries(AYARLAR.kurucuCevaplar)) {
        if (kucuk === k || kucuk.includes(k)) { sonCevapZamani = simdi; setTimeout(() => { if (bot === currentBot && currentBot.entity) currentBot.chat(rastgeleSec(v)); }, 900); return; }
      }
    }
    for (const [k, v] of Object.entries(AYARLAR.cevaplar)) {
      if (kucuk.includes(k)) { sonCevapZamani = simdi; setTimeout(() => { if (bot === currentBot && currentBot.entity) currentBot.chat(v); }, 1100); break; }
    }
  });

  currentBot.on('kicked', () => { botSunucuda = false; sonDurum = "Tekrar baglaniyor..."; });
  currentBot.on('error', () => { botSunucuda = false; sonDurum = "Baglanti bekleniyor..."; });
  currentBot.on('end', () => {
    botSunucuda = false; sonDurum = "Yeniden baglaniliyor..."; clearInterval(antiAfkTimer);
    if (bot === currentBot) bot = undefined;
    setTimeout(createBot, Math.min(5000 * 2 ** reconnectAttempts++, 60000));
  });
}
createBot();
