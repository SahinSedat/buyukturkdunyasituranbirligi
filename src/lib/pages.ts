// Panelden düzenlenebilen sabit sayfalar ve varsayılan metinleri.
// ÖNEMLİ: Yasal metinler şablondur; yayın öncesi bir hukukçuya kontrol ettirilmelidir.
import { TUZUK_HTML } from "./tuzuk";
import type { SiteSettings } from "./types";

/** Tüzükten alınan resmi dernek bilgileri */
export const DERNEK_INFO = {
  merkez: "Aydın",
  kutukNo: "09.023.066",
  kurulus: "25.05.2021",
  vergiDairesi: "Efeler - Aydın",
  vergiNo: "8761306339",
};

export const PAGE_SLUGS = ["tuzuk", "faaliyetler", "kvkk", "kullanici-sozlesmesi", "cerez-politikasi", "uyelik-sozlesmesi"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const PAGE_TITLES: Record<PageSlug, string> = {
  tuzuk: "Dernek Tüzüğü",
  faaliyetler: "Faaliyetlerimiz",
  kvkk: "KVKK Aydınlatma Metni",
  "kullanici-sozlesmesi": "Kullanıcı Sözleşmesi",
  "cerez-politikasi": "Çerez Politikası",
  "uyelik-sozlesmesi": "Üyelik Sözleşmesi ve Taahhütname",
};

export function defaultPage(slug: PageSlug, s: Pick<SiteSettings, "officialName" | "email" | "address" | "entryFee" | "annualFee">): string {
  const org = s.officialName;
  const mail = s.email || "dernek e-posta adresi";
  const adr = (s.address || `dernek merkezi (${DERNEK_INFO.merkez})`).replace(/\n/g, ", ");
  const d = DERNEK_INFO;
  const kimlik = `<p><strong>Veri sorumlusu:</strong> ${org}<br>Merkez: ${d.merkez} · Dernek Kütük No: ${d.kutukNo} · Kuruluş: ${d.kurulus}<br>Vergi Dairesi / No: ${d.vergiDairesi} / ${d.vergiNo}<br>Adres: ${adr} · E-posta: ${mail}</p>`;
  const giris = s.entryFee || "25 TL";
  const yillik = s.annualFee || "25 TL";
  switch (slug) {
    case "tuzuk":
      return TUZUK_HTML;
    case "faaliyetler":
      return `<p>${org} olarak Türk dünyasının ortak kültür ve tarih mirasını yaşatmak, topluluklar arasında dayanışmayı güçlendirmek ve ihtiyaç sahiplerine destek olmak amacıyla çalışıyoruz.</p>
<h2>Kültür ve eğitim</h2><p>Konferanslar, paneller, söyleşiler ve kültür buluşmaları düzenliyor; Türk dünyasının dili, tarihi ve edebiyatı üzerine yayınlar hazırlıyoruz.</p>
<h2>Sosyal yardımlaşma</h2><p>İhtiyaç sahibi ailelere, öğrencilere ve afetzedelere bağışçılarımızın desteğiyle yardım ulaştırıyoruz.</p>
<h2>Dayanışma ve iş birliği</h2><p>Türk dünyasındaki sivil toplum kuruluşları, akademisyenler ve gençlerle ortak projeler yürütüyoruz.</p>`;
    case "kvkk":
      return `<p>Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu sıfatıyla <strong>${org}</strong> (“Dernek”) tarafından, 5253 sayılı Dernekler Kanunu ve Dernek Tüzüğü kapsamında yürütülen faaliyetler için hazırlanmıştır.</p>
${kimlik}
<h2>İşlenen kişisel veriler</h2><ul><li><strong>Kimlik:</strong> ad soyad, T.C. kimlik no, anne-baba adı, doğum yeri ve tarihi</li><li><strong>İletişim:</strong> telefon, e-posta, ev ve iş adresi</li><li><strong>Mesleki bilgiler:</strong> meslek, öğrenim durumu</li><li><strong>Görsel veri:</strong> vesikalık fotoğraf, imzalı üyelik formu</li><li><strong>Üyelik ve mali işlem bilgileri:</strong> üye numarası, Yönetim Kurulu karar bilgileri, aidat ve bağış kayıtları, banka dekontları</li><li><strong>Site kullanım bilgileri:</strong> hesap bilgileri, oturum ve güvenlik kayıtları</li><li><strong>Özel nitelikli veri:</strong> yalnızca açık rızanız olması halinde kan grubu bilgisi</li></ul>
<h2>İşleme amaçları</h2><ul><li>Tüzüğün 4. maddesi uyarınca üyelik başvurularının alınması, Yönetim Kurulunca değerlendirilmesi ve üye kayıt defterine işlenmesi</li><li>Tüzüğün 5. ve 6. maddeleri uyarınca üyelikten çıkma ve çıkarılma işlemlerinin yürütülmesi</li><li>Tüzüğün 23. maddesi uyarınca giriş ödentisi, yıllık aidat ve bağışların tahsili ile alındı belgesi/dekont kayıtlarının tutulması</li><li>Genel kurul toplantılarına çağrı yapılması (Tüzük md. 8: e-posta, telefon mesajı veya internet sitesi ilanı)</li><li>Tüzüğün 24-27. maddelerindeki defter tutma, beyanname ve mülki idare amirliğine bildirim yükümlülüklerinin yerine getirilmesi</li><li>Dernek faaliyetleri, etkinlikleri ve anketleri hakkında bilgilendirme yapılması</li><li>Üyelik sorgulama hizmetinin sunulması (yalnızca maskelenmiş ad ve üyelik durumu gösterilir)</li></ul>
<h2>Hukuki sebepler</h2><p>KVKK m.5/2 kapsamında kanunlarda açıkça öngörülmesi (5253 sayılı Dernekler Kanunu ve Dernekler Yönetmeliği), üyelik ilişkisinin kurulması ve ifası, Derneğin hukuki yükümlülüklerini yerine getirmesi ve meşru menfaati; kan grubu gibi özel nitelikli veriler için KVKK m.6 uyarınca açık rızanız.</p>
<h2>Saklama süresi</h2><p>Üye kayıt defteri ve mali kayıtlar ilgili mevzuatta öngörülen süreler boyunca saklanır. Tüzüğün 25. maddesi uyarınca alındı belgeleri, harcama belgeleri ve diğer belgeler 5 yıl süreyle saklanır. Süresi dolan veriler silinir, yok edilir veya anonim hale getirilir.</p>
<h2>Aktarım</h2><p>Kişisel verileriniz; kanunen yetkili kamu kurum ve kuruluşlarına (mülki idare amirlikleri, Sivil Toplumla İlişkiler Genel Müdürlüğü, yargı mercileri) ve internet sitesinin barındırıldığı bulut altyapı sağlayıcısına (Google Cloud / Firebase, Avrupa Birliği veri merkezleri) yalnızca yukarıdaki amaçlarla sınırlı olarak aktarılabilir. Yurt dışındaki sunucularda saklama, KVKK m.9 hükümlerine uygun olarak yapılır.</p>
<h2>Haklarınız</h2><p>KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işlenme amacını öğrenme, aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, silinmesini veya yok edilmesini isteme, otomatik analiz sonucu aleyhinize bir sonuca itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı <strong>${mail}</strong> adresine veya ${adr} adresine yazılı olarak iletebilirsiniz. Başvurular en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.</p>`;
    case "kullanici-sozlesmesi":
      return `<p>Bu sözleşme, ${org} internet sitesini ve üyelik hizmetlerini kullanan kişiler ile Dernek arasındaki kuralları belirler. Siteye üye olarak bu sözleşmeyi kabul etmiş sayılırsınız.</p>
<h2>Hesap</h2><p>Kullanıcı, hesap bilgilerinin doğruluğundan ve şifresinin gizliliğinden sorumludur. Başkası adına hesap açılamaz.</p>
<h2>Kullanım kuralları</h2><ul><li>Site hukuka, genel ahlaka ve Dernek amaçlarına aykırı biçimde kullanılamaz.</li><li>Yüklenen belgelerin (dekont, form, fotoğraf) doğru ve kullanıcıya ait olması gerekir.</li><li>Sitedeki içerikler izinsiz çoğaltılamaz ve ticari amaçla kullanılamaz.</li></ul>
<h2>Site hesabı ve dernek üyeliği</h2><p>Siteye kayıt olmak dernek üyeliği anlamına gelmez. Dernek üyeliği, başvurunun Yönetim Kurulu tarafından kabul edilmesiyle başlar.</p>
<h2>Değişiklikler</h2><p>Dernek bu sözleşmeyi güncelleyebilir; güncel metin bu sayfada yayımlanır.</p>
<p>İletişim: ${mail}</p>`;
    case "cerez-politikasi":
      return `<p>Bu politika, ${org} internet sitesinde kullanılan çerezler ve benzeri tarayıcı depolama teknolojileri (yerel depolama, IndexedDB) hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.</p>
${kimlik}
<h2>Zorunlu çerezler ve depolama</h2><ul><li><strong>Oturum bilgisi:</strong> Giriş yaptığınızda hesabınızın açık kalması için Firebase Authentication tarafından tarayıcınızda saklanır.</li><li><strong>Çerez tercihi:</strong> Çerez bildirimine verdiğiniz yanıt, bildirimin tekrar gösterilmemesi için saklanır.</li><li><strong>Anket katılımı:</strong> Aynı ankete birden fazla oy verilmesini önlemek için tarayıcınızda bir kayıt tutulur.</li></ul><p>Bu kayıtlar sitenin çalışması için zorunludur ve KVKK m.5/2 kapsamında açık rıza gerektirmez.</p>
<h2>Analiz ve reklam çerezleri</h2><p>Sitemiz şu anda reklam, pazarlama veya üçüncü taraf takip çerezi kullanmamaktadır. İleride ziyaret istatistikleri için çerez kullanılması halinde bu çerezler yalnızca onay vermeniz durumunda etkinleştirilir ve bu sayfa güncellenir.</p>
<h2>Üçüncü taraf bağlantılar</h2><p>Sitemizde yer alan sosyal medya bağlantılarına (Facebook, Instagram, X, YouTube vb.) tıkladığınızda ilgili platformun kendi çerez politikası geçerli olur.</p>
<h2>Tercihlerinizi yönetme</h2><p>Sayfanın altındaki “Çerez Tercihleri” bağlantısından onayınızı dilediğiniz zaman değiştirebilirsiniz. Ayrıca tarayıcı ayarlarınızdan çerezleri ve site verilerini silebilir veya engelleyebilirsiniz; bu durumda oturum açma gibi bazı özellikler çalışmayabilir.</p>
<p>Sorularınız için: ${mail}</p>`;
    case "uyelik-sozlesmesi":
      return `<p>5253 sayılı Dernekler Kanunu ve ${org} Tüzüğüne göre derneğe asil üye olmamda yasal olarak sakıncalı bir yanım yoktur. Derneğin amaç ve ilkelerini benimsediğimi, bu doğrultuda çalışmayı kabul ettiğimi beyan ederim.</p>
<p>Yönetim Kurulunca olumlu karşılandığı takdirde asil üye olmak istiyorum. Açık kimliğimi kendi beyanıma göre doldurduğumu, tüzükte yazılı giriş ödentisi ve yıllık aidatı ödemeyi taahhüt ettiğimi kabul ederim.</p>
<h2>Üyelik şartları ve başvuru (Tüzük md. 4)</h2><p>Fiil ehliyetine sahip bulunan, derneğin amaç ve ilkelerini benimseyen ve mevzuatın öngördüğü koşulları taşıyan her gerçek ve tüzel kişi üye olabilir. Yabancı gerçek kişilerin üye olabilmesi için Türkiye’de yerleşme hakkına sahip olması gerekir. Başvuru, Yönetim Kurulunca en çok otuz gün içinde kabul veya ret şeklinde karara bağlanır ve sonuç başvuru sahibine bildirilir. Kabul edilen üye, üye kayıt defterine kaydedilir.</p>
<h2>Aidat (Tüzük md. 23)</h2><p>Üyelerden giriş ödentisi olarak <strong>${giris}</strong>, yıllık olarak <strong>${yillik}</strong> aidat alınır. Bu miktarları artırmaya veya eksiltmeye Genel Kurul yetkilidir.</p>
<h2>Üyenin yükümlülükleri</h2><ul><li>Dernek tüzüğüne ve dernek organlarınca verilen kararlara uymak</li><li>Giriş ödentisi ve yıllık aidatı zamanında ödemek</li><li>Verilen görevleri yerine getirmek</li><li>İletişim bilgilerindeki değişiklikleri derneğe bildirmek</li></ul>
<h2>Üyelikten çıkma (Tüzük md. 5)</h2><p>Her üye yazılı olarak bildirmek kaydıyla dernekten çıkma hakkına sahiptir. İstifa dilekçesi Yönetim Kuruluna ulaştığı anda çıkış işlemleri sonuçlanmış sayılır. Üyelikten ayrılma, üyenin derneğe olan birikmiş borçlarını sona erdirmez.</p>
<h2>Üyelikten çıkarılma (Tüzük md. 6)</h2><p>Dernek tüzüğüne aykırı davranmak, verilen görevlerden sürekli kaçınmak, yazılı ikazlara rağmen üyelik aidatını altı ay içinde ödememek, dernek organlarınca verilen kararlara uymamak, üye olma şartlarını kaybetmek gibi hallerde Yönetim Kurulu kararı ile üyelikten çıkarılır. Dernekten çıkan veya çıkarılanlar üye kayıt defterinden silinir ve dernek malvarlığında hak iddia edemez.</p>
<h2>Genel kurul (Tüzük md. 8)</h2><p>Olağan genel kurul 3 yılda bir, Ekim ayı içerisinde toplanır. Genel kurula katılma hakkı bulunan üyeler en az on beş gün önceden; internet sayfası ilanı, yazılı bildirim, e-posta veya telefon mesajı yoluyla toplantıya çağrılır. Her üyenin bir oy hakkı vardır ve oy şahsen kullanılır.</p>`;
  }
}
