/* eslint-disable @typescript-eslint/no-explicit-any */
// DEMO MODU: örnek içerik. Kişiler ve iletişim bilgileri tamamen hayalidir.

const ts = (iso: string) => ({ __ts: new Date(iso).getTime() });

function cover(a: string, b: string) {
  const star = (x: number, y: number, s: number, o: number) =>
    `<g transform="translate(${x} ${y})" fill="#c9a227" opacity="${o}"><rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}"/><rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" transform="rotate(45)"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/>${star(1250, 300, 140, 0.9)}${star(1250, 300, 60, 0.0)}<circle cx="1250" cy="300" r="55" fill="${a}"/>${star(300, 700, 70, 0.35)}${star(700, 180, 40, 0.25)}${star(950, 720, 26, 0.3)}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function avatar(initials: string, bg: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="${bg}"/><text x="100" y="100" dy=".35em" text-anchor="middle" font-family="Georgia,serif" font-size="78" fill="#fff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const p = (t: string) => `<p>${t}</p>`;

export function seed() {
  const now = new Date().toISOString();
  const art = (o: any) => ({
    summary: "",
    coverURL: "",
    category: "",
    tags: [],
    seoTitle: "",
    seoDescription: "",
    reviewNote: "",
    createdAt: o.publishAt ?? ts(now),
    updatedAt: o.publishAt ?? ts(now),
    ...o,
  });

  return {
    version: 6,
    auth: {
      "demo-admin": { uid: "demo-admin", email: "admin@turankengesi.org", password: "demo1234" },
      "demo-ahmet": { uid: "demo-ahmet", email: "ahmet@turankengesi.org", password: "demo1234" },
      "demo-ayse": { uid: "demo-ayse", email: "ayse@turankengesi.org", password: "demo1234" },
      "demo-uye": { uid: "demo-uye", email: "uye@turankengesi.org", password: "demo1234" },
      "demo-basvuru": { uid: "demo-basvuru", email: "basvuru@turankengesi.org", password: "demo1234" },
    } as Record<string, { uid: string; email: string; password: string }>,
    cols: {
      settings: {
        site: {
          namePrefix: "Büyük Türk Dünyası",
          name: "Turan Kengeşi",
          nameSuffix: "Derneği",
          slogan: "Kökümüz Bir, Geleceğimiz Bir.",
          heroSlides: [],
          atlasImage: "/img/atlas.jpg",
          about:
            "Büyük Türk Dünyası Turan Kengeşi Derneği; Türk dünyasının dilini, tarihini ve kültürel mirasını araştırmak, yaşatmak ve gelecek kuşaklara aktarmak amacıyla kurulmuştur. Konferanslar, kültür buluşmaları ve yayınlarla Türk toplulukları arasında köprü kurar.",
          logoURL: "/logo.jpg",
          email: "iletisim@turankengesi.org",
          phone: "+90 312 000 00 00",
          address: "Kızılay, Çankaya\nAnkara",
          social: { instagram: "https://instagram.com/", x: "https://x.com/" },
          categories: ["Türk Dünyası", "Kültür", "Tarih", "Dil ve Edebiyat", "Duyurular"],
          paymentsEnabled: true,
          officialName: "Türk İslam Dünyası Turan Kengeşi Sosyal Yardımlaşma ve Dayanışma Derneği",
          presidentName: "Adnan Şimşek",
          entryFee: "100 ₺",
          annualFee: "600 ₺",
          duesText: "Yıllık aidatınızı aşağıdaki hesaba, açıklama kısmına adınızı ve üye numaranızı yazarak yatırabilir, dekontu bu sayfadan yükleyebilirsiniz.",
          donationText: "Derneğimizin kültür, eğitim ve sosyal yardımlaşma faaliyetlerine bağışlarınızla destek olabilirsiniz. Bağışınızı yaptıktan sonra dekontu yükleyerek bize iletebilirsiniz.",
          bankAccounts: [
            { bank: "Örnek Bankası (DEMO)", holder: "Turan Kengeşi Derneği", iban: "TR000000000000000000000001", purpose: "genel" },
            { bank: "Örnek Katılım Bankası (DEMO)", holder: "Turan Kengeşi Derneği", iban: "TR000000000000000000000002", purpose: "bagis" },
          ],
          membershipFormURL: "",
          statuteURL: "",
        },
      },
      members: {
        "demo-uye": {
          uid: "demo-uye", email: "uye@turankengesi.org", name: "Kerem Aslan", phone: "0555 000 00 00",
          status: "approved", source: "online", memberNo: 1, decisionNo: "2026/14", decisionDate: "15.11.2026",
          form: { tc: "10000000146", parents: "Ali - Fatma", birthPlaceDate: "Konya, 12.03.1988", job: "Öğretmen", education: "Lisans", blood: "A Rh+", homeAddress: "Selçuklu, Konya", workAddress: "" },
          appliedAt: ts("2026-11-10T10:00:00"), approvedAt: ts("2026-11-15T10:00:00"), createdAt: ts("2026-11-10T09:00:00"), verifyId: "d7b77830aa7e2a565c81eb61f90706f961e32076f979c7523b13a97cafee7a03",
        },
        "demo-basvuru": {
          uid: "demo-basvuru", email: "basvuru@turankengesi.org", name: "Zeynep Arslan", phone: "0532 000 00 00",
          status: "pending", source: "online",
          form: { tc: "10000000078", parents: "Hasan - Elif", birthPlaceDate: "Ankara, 05.06.1995", job: "Mühendis", education: "Yüksek lisans", blood: "", homeAddress: "Çankaya, Ankara", workAddress: "Ankara" },
          appliedAt: ts("2026-11-27T21:10:00"), createdAt: ts("2026-11-27T20:50:00"),
        },
        offline1: {
          uid: null, email: "", name: "Mustafa Kaya", phone: "0505 000 00 00", status: "approved", source: "admin", memberNo: 2,
          decisionNo: "2021/3", decisionDate: "10.03.2021", form: { tc: "", parents: "", birthPlaceDate: "", job: "Esnaf", education: "Lise", blood: "", homeAddress: "Konya", workAddress: "" },
          createdAt: ts("2026-11-20T10:00:00"), approvedAt: ts("2026-11-20T10:00:00"),
        },
      },
      memberVerify: {
        "d7b77830aa7e2a565c81eb61f90706f961e32076f979c7523b13a97cafee7a03": { memberNo: 1, name: "K**** A****", status: "approved", since: "15.11.2026" },
      },
      payments: {
        p1: { kind: "dues", uid: "demo-uye", name: "Kerem Aslan", email: "uye@turankengesi.org", phone: "0555 000 00 00", amount: 600, period: "2026", note: "", filePath: "demo/dekont.pdf", fileName: "dekont.pdf", status: "pending", createdAt: ts("2026-11-26T14:00:00") },
        p2: { kind: "donation", uid: null, name: "Hayırsever bir vatandaş", email: "", phone: "", amount: 1500, period: "", note: "Öğrenci bursu için", filePath: "demo/bagis.pdf", fileName: "bagis.pdf", status: "approved", createdAt: ts("2026-11-22T11:00:00") },
      },
      polls: {
        poll1: { question: "Bir sonraki büyük etkinliğimiz hangi konuda olsun?", options: ["Türk dünyası müzik gecesi", "Orta Asya tarihi konferansı", "Geleneksel el sanatları atölyesi", "Gençlik buluşması"], active: true, showResults: true, createdAt: ts("2026-11-25T10:00:00") },
      },
      pages: {},
      users: {
        "demo-admin": { role: "admin", active: true, trusted: true, email: "admin@turankengesi.org", createdAt: ts("2026-09-01") },
        "demo-ahmet": { role: "editor", active: true, trusted: false, email: "ahmet@turankengesi.org", createdAt: ts("2026-09-10") },
        "demo-ayse": { role: "editor", active: true, trusted: true, email: "ayse@turankengesi.org", createdAt: ts("2026-09-12") },
      },
      profiles: {
        "demo-admin": {
          name: "Mehmet Kaya",
          title: "Dernek Başkanı",
          bio: "Turan Kengeşi kurucu başkanı. Türk dünyası ile kültürel iş birliği projeleri yürütüyor.",
          photoURL: avatar("MK", "#0a5c63"),
          social: {},
        },
        "demo-ahmet": {
          name: "Ahmet Yılmaz",
          title: "Türk Dünyası Araştırmacısı",
          bio: "Kültür ve tarih editörü. Orta Asya Türk toplulukları ve sözlü edebiyat gelenekleri üzerine yazıyor.",
          photoURL: avatar("AY", "#0e7c86"),
          social: { x: "https://x.com/" },
        },
        "demo-ayse": {
          name: "Ayşe Demir",
          title: "Tarih Editörü",
          bio: "Eski Türk yazıtları ve Türk dili tarihi üzerine çalışıyor. Derneğin tarih dosyalarını hazırlıyor.",
          photoURL: avatar("AD", "#9a7b17"),
          social: { linkedin: "https://linkedin.com/" },
        },
      },
      invites: {},
      media: {},
      articles: {
        a1: art({
          title: "Türk Dünyasında Ortak Kültürel Miras: Geçmişten Geleceğe",
          slug: "turk-dunyasinda-ortak-kulturel-miras",
          summary: "Tarih, dil, inanç ve kültür birliğiyle Türk dünyasının ortak mirasını ve gelecekteki iş birliği alanlarını inceliyoruz.",
          coverURL: "/img/featured-demo.jpg",
          category: "Kültür",
          tags: ["Türk Dünyası", "Kültür", "Gelenek"],
          authorId: "demo-ahmet",
          status: "published",
          publishAt: ts("2026-11-26T20:00:00"),
          content:
            p("Türk dünyası; Balkanlardan Sibirya'ya, Kafkasya'dan Doğu Türkistan'a kadar uzanan geniş bir coğrafyaya yayılmıştır. Bu coğrafyada yaşayan topluluklar farklı devletlerde, farklı alfabelerle yazsalar da ortak bir kültür hafızasını paylaşırlar.") +
            "<h2>Dil: ortak hafızanın taşıyıcısı</h2>" +
            p("Türkçenin lehçeleri arasında temel kelime hazinesi, ses uyumu ve ek yapısı büyük ölçüde ortaktır. “Ata”, “ana”, “yol”, “su” gibi kelimeler binlerce kilometre arayla aynı anlamı taşır.") +
            "<blockquote>Bir milletin hafızası, dilinde ve türkülerinde saklıdır.</blockquote>" +
            "<h2>Müzik ve sözlü gelenek</h2>" +
            p("Kopuz, dombıra ve bağlama gibi telli çalgılar; ozan, akın ve aşık gelenekleri aynı kökten beslenir. Destanlar kuşaktan kuşağa sözlü olarak aktarılmış, ortak değerleri yaşatmıştır.") +
            "<h2>El sanatları</h2>" +
            p("Halı ve kilim motiflerinde, keçe sanatında ve süslemelerde tekrar eden semboller; koçboynuzu, hayat ağacı ve sekiz köşeli yıldız gibi motifler bu ortaklığın görsel izleridir."),
        }),
        a2: art({
          title: "Nevruz: Baharın ve Birliğin Bayramı",
          slug: "nevruz-baharin-ve-birligin-bayrami",
          summary: "Her yıl 21 Mart'ta kutlanan Nevruz, Türk dünyasında doğanın uyanışını ve yeniden başlangıcı simgeliyor.",
          coverURL: cover("#3f8f4f", "#0e5c5e"),
          category: "Türk Dünyası",
          tags: ["Nevruz", "Bayram"],
          authorId: "demo-ayse",
          status: "published",
          publishAt: ts("2026-11-18T09:30:00"),
          content:
            p("Nevruz, gece ile gündüzün eşitlendiği bahar ekinoksunda kutlanan, köklü bir bayramdır. Türk dünyasının pek çok bölgesinde ateş üzerinden atlama, yumurta tokuşturma ve özel yemeklerle karşılanır.") +
            "<h2>Ortak bir takvim, ortak bir sevinç</h2>" +
            p("Kazakistan'da “Nauryz”, Kırgızistan'da “Nooruz”, Azerbaycan'da “Novruz” olarak anılan bayram, farklı adlarla aynı coşkuyu paylaşır.") +
            "<ul><li>Ateş yakılması ve üzerinden atlanması</li><li>Sümelek gibi geleneksel yemekler</li><li>Büyüklerin ziyaret edilmesi ve küslerin barışması</li></ul>",
        }),
        a3: art({
          title: "Orhun Yazıtları ve Türk Dilinin İlk Abideleri",
          slug: "orhun-yazitlari-ve-turk-dilinin-ilk-abideleri",
          summary: "8. yüzyılda Göktürk harfleriyle dikilen Orhun Yazıtları, Türk adının ve Türkçenin bilinen en eski yazılı belgeleri arasında.",
          coverURL: cover("#7a5a1c", "#2f2a1d"),
          category: "Tarih",
          tags: ["Orhun", "Göktürk", "Yazıtlar"],
          authorId: "demo-ayse",
          status: "published",
          publishAt: ts("2026-11-10T14:00:00"),
          content:
            p("Bugünkü Moğolistan topraklarında, Orhun Nehri vadisinde bulunan yazıtlar; Kül Tigin, Bilge Kağan ve Tonyukuk adına dikilmiştir. Göktürk alfabesiyle yazılan metinler, devletin tarihini ve halka verilen öğütleri anlatır.") +
            "<h2>Yazıtların çözülmesi</h2>" +
            p("Danimarkalı dil bilimci Vilhelm Thomsen, 1893 yılında Göktürk harflerini çözmeyi başarmıştır. Bu gelişme, Türk dili tarihinin incelenmesinde yeni bir dönem açmıştır.") +
            "<blockquote>Üstte mavi gök çökmedikçe, altta yağız yer delinmedikçe, Türk milleti, ilini töreni kim bozabilir?</blockquote>" +
            p("Yazıtlar bugün yalnızca tarih belgesi değil, aynı zamanda güçlü bir edebi metin olarak da okunmaktadır."),
        }),
        a4: art({
          title: "Dede Korkut Hikâyelerinde Değerler",
          slug: "dede-korkut-hikayelerinde-degerler",
          summary: "Oğuz boylarının destansı anlatıları olan Dede Korkut hikâyelerinde misafirperverlik, cesaret ve aile bağları öne çıkıyor.",
          coverURL: cover("#8c2f39", "#3b1d22"),
          category: "Dil ve Edebiyat",
          tags: ["Dede Korkut", "Destan"],
          authorId: "demo-ahmet",
          status: "published",
          publishAt: ts("2026-11-02T11:00:00"),
          content:
            p("Dede Korkut Kitabı, Oğuz Türklerinin yaşayışını, inançlarını ve değerlerini yansıtan on iki hikâyeden oluşur. Hikâyelerde bilge bir ozan olan Dede Korkut, zor zamanlarda yol gösteren kişidir.") +
            "<h2>Öne çıkan değerler</h2>" +
            "<ol><li>Misafirperverlik ve cömertlik</li><li>Cesaret ve sözünde durmak</li><li>Anne ve babaya saygı</li><li>Kadının toplumdaki saygın yeri</li></ol>" +
            p("Bu anlatılar, bugün de Türk dünyasının farklı bölgelerinde ortak bir kültür kaynağı olarak okunmaktadır."),
        }),
        a5: art({
          title: "Derneğimizin 2026-2027 Etkinlik Takvimi Açıklandı",
          slug: "dernegimizin-2026-2027-etkinlik-takvimi-aciklandi",
          summary: "Konferanslar, kültür akşamları ve Nevruz şenliğiyle dolu yeni dönem programımızı paylaşıyoruz.",
          coverURL: cover("#c9a227", "#0e7c86"),
          category: "Duyurular",
          tags: ["Duyuru", "Etkinlik"],
          authorId: "demo-admin",
          status: "published",
          publishAt: ts("2026-11-26T08:00:00"),
          content:
            p("Yeni dönemde üyelerimiz ve tüm ilgilenenler için zengin bir program hazırladık. Etkinliklerimizin ayrıntılarını Etkinlikler sayfamızdan takip edebilirsiniz.") +
            p("Tüm etkinliklerimiz herkese açık ve ücretsizdir. Katılım için ön kayıt yeterlidir."),
        }),
        a6: art({
          title: "İpek Yolu Şehirleri: Semerkant ve Buhara",
          slug: "ipek-yolu-sehirleri-semerkant-ve-buhara",
          summary: "Ticaretin, bilimin ve sanatın buluştuğu iki kadim şehrin hikâyesi.",
          coverURL: cover("#1f5f9e", "#0e7c86"),
          category: "Tarih",
          tags: ["İpek Yolu", "Özbekistan"],
          authorId: "demo-ahmet",
          status: "pending",
          publishAt: null,
          updatedAt: ts("2026-11-26T16:20:00"),
          content:
            p("Semerkant ve Buhara, yüzyıllar boyunca İpek Yolu üzerindeki en önemli duraklardan oldu. Medreseleri, kervansarayları ve çarşılarıyla bilim ve ticaretin merkezi haline geldiler.") +
            p("Bu yazıda iki şehrin mimari mirasını ve Türk-İslam medeniyetindeki yerini inceliyoruz. Registan Meydanı, Uluğ Bey Medresesi ve Buhara'nın tarihi çarşıları yazının odağında yer alıyor."),
        }),
        a7: art({
          title: "Türk Müziğinde Kopuz Geleneği",
          slug: "turk-muziginde-kopuz-gelenegi",
          summary: "",
          category: "Kültür",
          authorId: "demo-ahmet",
          status: "draft",
          publishAt: null,
          updatedAt: ts("2026-11-25T21:05:00"),
          content: p("Kopuz, ozanların elinde destanlara eşlik eden kadim bir çalgıdır. (Taslak — devam edecek)"),
        }),
      },
      inbox: {
        m1: {
          kind: "membership",
          name: "Kerem Aslan",
          email: "kerem@example.com",
          phone: "0555 000 00 00",
          city: "Konya",
          message: "Türk dili ve edebiyatı öğretmeniyim. Derneğin etkinliklerinde gönüllü olarak yer almak istiyorum.",
          read: false,
          createdAt: ts("2026-11-26T18:40:00"),
        },
      },
      events: {
        e1: {
          title: "Türk Dünyası Kültür Buluşması",
          date: ts("2026-12-15T19:00:00"),
          location: "Ankara",
          description: "Türk dünyasından müzik, şiir ve yöresel ikramlarla dolu bir akşam.",
          coverURL: cover("#0e7c86", "#c9a227"),
          published: true,
        },
        e2: {
          title: "Turan Kengeşi Çalıştayı",
          date: ts("2026-12-22T10:00:00"),
          location: "İstanbul",
          description: "Türk dünyası ile kültürel ve akademik iş birliği alanlarının ele alınacağı çalıştay.",
          coverURL: "",
          published: true,
        },
        e5: {
          title: "Türk Dünyası Gençlik Zirvesi",
          date: ts("2027-01-05T11:00:00"),
          location: "Konya",
          description: "Türk dünyasından gençleri bir araya getiren zirve.",
          coverURL: "",
          published: true,
        },
        e3: {
          title: "Nevruz Şenliği",
          date: ts("2027-03-21T11:00:00"),
          location: "Ankara, Gençlik Parkı",
          description: "Baharın gelişini geleneksel oyunlar, müzik ve ateş yakma töreniyle kutluyoruz.",
          coverURL: "",
          published: true,
        },
        e4: {
          title: "Dede Korkut Okumaları",
          date: ts("2026-10-18T15:00:00"),
          location: "Ankara, Dernek Merkezi",
          description: "Dede Korkut hikâyelerini birlikte okuduk ve tartıştık.",
          coverURL: "",
          published: true,
        },
      },
    } as Record<string, Record<string, any>>,
  };
}
