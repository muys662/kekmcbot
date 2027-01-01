const mineflayer = require('mineflayer');
const express = require('express');

const YETKILI_OYUNCU = "Mirac237824";

const AYARLAR = {
  serverHost: "kekmc.mcsh.gg",
  serverPort: 25565,
  botUsername: "KEKMCBOT",
  botChunk: 1,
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
    "selam": "Aleykümselam, KEKMC'ye hoş geldin!"
  }
};

const app = express();
app.get('/', (req, res) => res.send('KEKMCBOT 7/24 Aktif!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('🌐 Web sunucusu başlatıldı.');
});

let bot;
let reconnectAttempts = 0;
let antiAfkTimer;
let sonCevapZamani = 0;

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
    reconnectAttempts = 0;
    console.log(`✅ ${AYARLAR.botUsername} sunucuya giriş yaptı!`);
    currentBot.setControlState('sneak', true);

    clearInterval(antiAfkTimer);
    antiAfkTimer = setInterval(() => {
      if (bot !== currentBot || !currentBot.entity) return;
      currentBot.setControlState('jump', true);
      setTimeout(() => {
        if (bot === currentBot && currentBot.entity) {
          currentBot.setControlState('jump', false);
        }
      }, 500);
    }, 15000);
  });

  currentBot.on('chat', (username, message) => {
    if (username === currentBot.username) return;

    const temizMesaj = message.trim();
    const parcalar = temizMesaj.split(/\s+/);

    // 1. Sadece Mirac237824 yazdığında VIP verir (diğerleri yazarsa hiçbir şey yapmaz)
    if (username === YETKILI_OYUNCU && parcalar.length >= 3) {
      const grup = parcalar[0].toLowerCase();
      const komut = parcalar[1].toLowerCase();
      const hedefOyuncu = parcalar[2];

      if ((grup === 'vip' || grup === 'avip' || grup === 'mvip') && komut === 'ver') {
        currentBot.chat(`/lp user ${hedefOyuncu} parent set ${grup}`);
        setTimeout(() => {
          if (bot === currentBot && currentBot.entity) {
            currentBot.chat(`✅ ${hedefOyuncu} adlı oyuncuya ${grup.toUpperCase()} yetkisi verildi!`);
          }
        }, 800);
        return;
      }
    }

    // 2. Herkesin sorduğu bilgilendirme sorularını cevaplar
    const simdi = Date.now();
    if (simdi - sonCevapZamani < 3000) return;

    const mesajKucuk = temizMesaj.toLowerCase();

    for (const [anahtar, cevap] of Object.entries(AYARLAR.cevaplar)) {
      if (mesajKucuk.includes(anahtar.toLowerCase())) {
        sonCevapZamani = simdi;
        setTimeout(() => {
          if (bot === currentBot && currentBot.entity) {
            currentBot.chat(cevap);
          }
        }, 1000);
        break;
      }
    }
  });

  currentBot.on('kicked', (reason) => {
    console.log('🚫 Sunucudan atıldı:', reason);
  });

  currentBot.on('error', (err) => {
    console.error('⚠️ Hata:', err.message);
  });

  currentBot.on('end', () => {
    clearInterval(antiAfkTimer);
    if (bot === currentBot) bot = undefined;
    console.log('⛔️ Bağlantı kesildi, yeniden bağlanılıyor...');

    const delay = Math.min(5000 * 2 ** reconnectAttempts, 60000);
    reconnectAttempts += 1;
    setTimeout(createBot, delay);
  });
}

createBot();
