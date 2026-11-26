# Turan Kengeşi — Dernek sitesi + Yönetim paneli

Next.js 16 + Firebase (Authentication, Firestore, Storage) + Tailwind.

- Site: `/`, `/makaleler`, `/makale/[slug]`, `/yazar/[uid]`, `/etkinlikler`
- Panel: `/panel` (giriş: `/giris`, ilk kurulum: `/kurulum`, davet: `/davet/[kod]`)

## Yetkiler

| | Admin | Editör | Güvenilir editör |
|---|---|---|---|
| Profilini düzenleme, foto yükleme | ✓ | ✓ | ✓ |
| Makale yazma, taslak, görsel ekleme | ✓ | ✓ | ✓ |
| Yayına gönderme (onaya) | — | ✓ | — |
| Doğrudan yayınlama | ✓ | — | ✓ |
| Başkasının makalesini düzenleme/silme | ✓ | — | — |
| Editör davet etme, pasif yapma, rol verme | ✓ | — | — |
| Etkinlikler, Site ayarları | ✓ | — | — |

Yetkiler `firestore.rules` ve `storage.rules` içinde sunucu tarafında zorunlu tutulur.
Editör yayındaki makalesini değiştirirse makale yeniden onaya düşer.

## Kurulum (bir kez)

1. https://console.firebase.google.com → **Proje ekle** → ad: `turan-kengesi`.
2. **Build → Authentication → Başlayın → E-posta/Şifre**'yi etkinleştir.
3. **Build → Firestore Database → Veritabanı oluştur** → konum `eur3 (europe-west)` → üretim modu.
4. **Build → Storage → Başlayın** (Blaze plan isteyebilir).
5. **Proje ayarları → Genel → Uygulamalarınız → Web (</>)** → uygulama ekle → çıkan değerleri
   `.env.example` dosyasını `.env.local` olarak kopyalayıp içine yapıştır.
6. `.env.local` içine `NEXT_PUBLIC_FOUNDER_EMAIL=` dernek başkanının e-postasını yaz;
   **aynı e-postayı** `firestore.rules` içindeki `KURUCU_EPOSTA@ornek.com` yerine yaz.
7. Kuralları ve indeksleri yükle:
   ```bash
   firebase login
   firebase use --add          # turan-kengesi projesini seç
   npm run deploy:rules
   ```
8. `npm run dev` → http://localhost:3000/kurulum → başkan hesabını oluştur.
9. Panel → **Üyeler ve Editörler → Yeni Editör Ekle** → davet bağlantısını e-posta/WhatsApp ile gönder.

## Notlar

- Davet bağlantısı panelden kopyalanır veya e-posta uygulamasıyla gönderilir.
  Otomatik e-posta istenirse Firebase "Trigger Email" eklentisi eklenebilir.
- Makale içeriği hem kaydederken hem sitede gösterilirken temizlenir (XSS koruması).
- İleri tarihli yayınlar o tarih gelene kadar sitede görünmez.
