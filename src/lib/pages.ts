// Panelden düzenlenebilen sabit sayfalar ve varsayılan metinleri.
// ÖNEMLİ: Yasal metinler şablondur; yayın öncesi bir hukukçuya kontrol ettirilmelidir.
import type { SiteSettings } from "./types";

export const PAGE_SLUGS = ["faaliyetler", "kvkk", "kullanici-sozlesmesi", "cerez-politikasi", "uyelik-sozlesmesi"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const PAGE_TITLES: Record<PageSlug, string> = {
  faaliyetler: "Faaliyetlerimiz",
  kvkk: "KVKK Aydınlatma Metni",
  "kullanici-sozlesmesi": "Kullanıcı Sözleşmesi",
  "cerez-politikasi": "Çerez Politikası",
  "uyelik-sozlesmesi": "Üyelik Sözleşmesi ve Taahhütname",
};

export function defaultPage(slug: PageSlug, s: Pick<SiteSettings, "officialName" | "email" | "address">): string {
  const org = s.officialName;
  const mail = s.email || "dernek e-posta adresi";
  const adr = (s.address || "dernek merkez adresi").replace(/\n/g, ", ");
  switch (slug) {
    case "faaliyetler":
      return `<p>${org} olarak Türk dünyasının ortak kültür ve tarih mirasını yaşatmak, topluluklar arasında dayanışmayı güçlendirmek ve ihtiyaç sahiplerine destek olmak amacıyla çalışıyoruz.</p>
<h2>Kültür ve eğitim</h2><p>Konferanslar, paneller, söyleşiler ve kültür buluşmaları düzenliyor; Türk dünyasının dili, tarihi ve edebiyatı üzerine yayınlar hazırlıyoruz.</p>
<h2>Sosyal yardımlaşma</h2><p>İhtiyaç sahibi ailelere, öğrencilere ve afetzedelere bağışçılarımızın desteğiyle yardım ulaştırıyoruz.</p>
<h2>Dayanışma ve iş birliği</h2><p>Türk dünyasındaki sivil toplum kuruluşları, akademisyenler ve gençlerle ortak projeler yürütüyoruz.</p>`;
    case "kvkk":
      return `<p>Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu sıfatıyla <strong>${org}</strong> (“Dernek”) tarafından hazırlanmıştır.</p>
<h2>İşlenen kişisel veriler</h2><p>Kimlik (ad soyad, T.C. kimlik no, anne-baba adı, doğum yeri ve tarihi), iletişim (telefon, e-posta, adres), mesleki bilgiler (meslek, tahsil), görsel veriler (vesikalık fotoğraf), üyelik ve aidat/bağış işlem bilgileri ile açık rızanız olması halinde sağlık verisi niteliğindeki kan grubu bilgisi.</p>
<h2>İşleme amaçları</h2><ul><li>5253 sayılı Dernekler Kanunu ve tüzük kapsamında üyelik işlemlerinin yürütülmesi</li><li>Aidat ve bağış kayıtlarının tutulması</li><li>Dernek faaliyetleri hakkında bilgilendirme yapılması</li><li>Yasal yükümlülüklerin yerine getirilmesi ve yetkili kurumlara bilgi verilmesi</li></ul>
<h2>Hukuki sebepler</h2><p>KVKK m.5/2 kapsamında kanunlarda açıkça öngörülmesi, bir sözleşmenin kurulması veya ifası, hukuki yükümlülüğün yerine getirilmesi ve meşru menfaat; kan grubu gibi özel nitelikli veriler için açık rızanız.</p>
<h2>Aktarım</h2><p>Kişisel verileriniz yalnızca kanunen yetkili kamu kurumlarına ve hizmet aldığımız bilişim altyapı sağlayıcılarına (sunucu ve veri saklama hizmetleri) amaçla sınırlı olarak aktarılabilir.</p>
<h2>Haklarınız</h2><p>KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı <strong>${mail}</strong> adresine veya ${adr} adresine yazılı olarak iletebilirsiniz.</p>`;
    case "kullanici-sozlesmesi":
      return `<p>Bu sözleşme, ${org} internet sitesini ve üyelik hizmetlerini kullanan kişiler ile Dernek arasındaki kuralları belirler. Siteye üye olarak bu sözleşmeyi kabul etmiş sayılırsınız.</p>
<h2>Hesap</h2><p>Kullanıcı, hesap bilgilerinin doğruluğundan ve şifresinin gizliliğinden sorumludur. Başkası adına hesap açılamaz.</p>
<h2>Kullanım kuralları</h2><ul><li>Site hukuka, genel ahlaka ve Dernek amaçlarına aykırı biçimde kullanılamaz.</li><li>Yüklenen belgelerin (dekont, form, fotoğraf) doğru ve kullanıcıya ait olması gerekir.</li><li>Sitedeki içerikler izinsiz çoğaltılamaz ve ticari amaçla kullanılamaz.</li></ul>
<h2>Site hesabı ve dernek üyeliği</h2><p>Siteye kayıt olmak dernek üyeliği anlamına gelmez. Dernek üyeliği, başvurunun Yönetim Kurulu tarafından kabul edilmesiyle başlar.</p>
<h2>Değişiklikler</h2><p>Dernek bu sözleşmeyi güncelleyebilir; güncel metin bu sayfada yayımlanır.</p>
<p>İletişim: ${mail}</p>`;
    case "cerez-politikasi":
      return `<p>${org} internet sitesi, hizmetlerin çalışması için zorunlu çerezler ve benzeri tarayıcı depolama teknolojileri kullanır.</p>
<h2>Zorunlu çerezler</h2><p>Oturumunuzun açık kalması, güvenlik ve tercihlerinizin (örneğin çerez onayınızın) hatırlanması için gereklidir. Bu çerezler olmadan site düzgün çalışmaz.</p>
<h2>İsteğe bağlı çerezler</h2><p>Sitemiz şu anda reklam veya üçüncü taraf takip çerezi kullanmamaktadır. İleride ziyaret istatistikleri için çerez kullanılırsa yalnızca onay vermeniz halinde etkinleştirilir.</p>
<h2>Tercihlerinizi yönetme</h2><p>Tarayıcı ayarlarınızdan çerezleri silebilir veya engelleyebilirsiniz. Sitenin alt kısmındaki “Çerez Tercihleri” bağlantısından onayınızı değiştirebilirsiniz.</p>`;
    case "uyelik-sozlesmesi":
      return `<p>5253 sayılı Dernekler Kanunu ve ${org} tüzüğüne göre derneğe asil üye olmamda yasal olarak sakıncalı bir yanım yoktur.</p>
<p>Yönetim Kurulunca olumlu karşılandığı takdirde asil üye olmak istiyorum. Açık kimliğimi kendi beyanıma göre doldurduğumu, tüzükte yazılı giriş aidatı ve yıllık ödentiyi ödemeyi taahhüt ettiğimi kabul ederim.</p>
<h2>Üyenin yükümlülükleri</h2><ul><li>Dernek tüzüğüne ve Genel Kurul kararlarına uymak</li><li>Yıllık aidatı zamanında ödemek</li><li>İletişim bilgilerindeki değişiklikleri derneğe bildirmek</li></ul>
<h2>Üyelikten çıkma ve çıkarılma</h2><p>Üye yazılı bildirimle üyelikten çıkabilir. Tüzükte belirtilen hallerde Yönetim Kurulu kararıyla üyelikten çıkarılabilir.</p>`;
  }
}
