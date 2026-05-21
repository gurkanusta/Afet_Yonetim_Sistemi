// Tüm iller ve önemli ilçeleri — afet koordinasyonunda konum seçimi için.
export interface Province {
  name: string;
  districts: string[];
}

export const PROVINCES: Province[] = [
  {
    name: "Adana",
    districts: ["Seyhan", "Çukurova", "Yüreğir", "Sarıçam", "Ceyhan", "Kozan", "İmamoğlu", "Karataş", "Pozantı", "Tufanbeyli"],
  },
  {
    name: "Adıyaman",
    districts: ["Merkez", "Besni", "Çelikhan", "Gerger", "Gölbaşı", "Kahta", "Samsat", "Sincik", "Tut"],
  },
  {
    name: "Afyonkarahisar",
    districts: ["Merkez", "Bolvadin", "Çay", "Dazkırı", "Dinar", "Emirdağ", "İhsaniye", "Sandıklı", "Sinanpaşa", "Şuhut"],
  },
  {
    name: "Ağrı",
    districts: ["Merkez", "Diyadin", "Doğubayazıt", "Eleşkirt", "Hamur", "Patnos", "Taşlıçay", "Tutak"],
  },
  {
    name: "Aksaray",
    districts: ["Merkez", "Ağaçören", "Eskil", "Gülağaç", "Güzelyurt", "Ortaköy", "Sarıyahşi"],
  },
  {
    name: "Amasya",
    districts: ["Merkez", "Göynücek", "Gümüşhacıköy", "Hamamözü", "Merzifon", "Suluova", "Taşova"],
  },
  {
    name: "Ankara",
    districts: ["Çankaya", "Keçiören", "Yenimahalle", "Mamak", "Altındağ", "Etimesgut", "Sincan", "Pursaklar", "Gölbaşı", "Polatlı", "Beypazarı", "Kızılcahamam", "Haymana", "Nallıhan", "Şereflikoçhisar"],
  },
  {
    name: "Antalya",
    districts: ["Muratpaşa", "Kepez", "Konyaaltı", "Alanya", "Manavgat", "Serik", "Kemer", "Kaş", "Finike", "Kumluca", "Demre", "Gazipaşa", "Elmalı", "Korkuteli"],
  },
  {
    name: "Ardahan",
    districts: ["Merkez", "Çıldır", "Damal", "Göle", "Hanak", "Posof"],
  },
  {
    name: "Artvin",
    districts: ["Merkez", "Ardanuç", "Arhavi", "Borçka", "Hopa", "Murgul", "Şavşat", "Yusufeli"],
  },
  {
    name: "Aydın",
    districts: ["Efeler", "Bozdoğan", "Çine", "Germencik", "İncirliova", "Karacasu", "Karpuzlu", "Koçarlı", "Köşk", "Kuşadası", "Kuyucak", "Nazilli", "Söke", "Sultanhisar", "Didim", "Yenipazar"],
  },
  {
    name: "Balıkesir",
    districts: ["Altıeylül", "Karesi", "Ayvalık", "Bandırma", "Burhaniye", "Edremit", "Erdek", "Gönen", "Susurluk", "Bigadiç", "Dursunbey", "İvrindi", "Sındırgı"],
  },
  {
    name: "Bartın",
    districts: ["Merkez", "Amasra", "Kurucaşile", "Ulus"],
  },
  {
    name: "Batman",
    districts: ["Merkez", "Beşiri", "Gercüş", "Hasankeyf", "Kozluk", "Sason"],
  },
  {
    name: "Bayburt",
    districts: ["Merkez", "Aydıntepe", "Demirözü"],
  },
  {
    name: "Bilecik",
    districts: ["Merkez", "Bozüyük", "Gölpazarı", "İnhisar", "Osmaneli", "Pazaryeri", "Söğüt", "Yenipazar"],
  },
  {
    name: "Bingöl",
    districts: ["Merkez", "Adaklı", "Genç", "Karlıova", "Kiğı", "Solhan", "Yayladere", "Yedisu"],
  },
  {
    name: "Bitlis",
    districts: ["Merkez", "Adilcevaz", "Ahlat", "Güroymak", "Hizan", "Mutki", "Tatvan"],
  },
  {
    name: "Bolu",
    districts: ["Merkez", "Dörtdivan", "Gerede", "Göynük", "Kıbrıscık", "Mengen", "Mudurnu", "Seben", "Yeniçağa"],
  },
  {
    name: "Burdur",
    districts: ["Merkez", "Ağlasun", "Altınyayla", "Bucak", "Çavdır", "Çeltikçi", "Gölhisar", "Karamanlı", "Kemer", "Tefenni", "Yeşilova"],
  },
  {
    name: "Bursa",
    districts: ["Osmangazi", "Nilüfer", "Yıldırım", "İnegöl", "Gemlik", "Mudanya", "Orhangazi", "Mustafakemalpaşa", "Karacabey", "İznik", "Orhaneli", "Keles", "Büyükorhan", "Harmancık", "Kestel", "Gürsu"],
  },
  {
    name: "Çanakkale",
    districts: ["Merkez", "Ayvacık", "Bayramiç", "Biga", "Bozcaada", "Çan", "Eceabat", "Ezine", "Gelibolu", "Gökçeada", "Lapseki", "Yenice"],
  },
  {
    name: "Çankırı",
    districts: ["Merkez", "Atkaracalar", "Bayramören", "Çerkeş", "Eldivan", "Ilgaz", "Kızılırmak", "Korgun", "Kurşunlu", "Orta", "Şabanözü", "Yapraklı"],
  },
  {
    name: "Çorum",
    districts: ["Merkez", "Alaca", "Bayat", "Boğazkale", "Dodurga", "İskilip", "Kargı", "Laçin", "Mecitözü", "Oğuzlar", "Ortaköy", "Osmancık", "Sungurlu", "Uğurludağ"],
  },
  {
    name: "Denizli",
    districts: ["Merkezefendi", "Pamukkale", "Acıpayam", "Babadağ", "Baklan", "Bekilli", "Beyağaç", "Bozkurt", "Buldan", "Çal", "Çameli", "Çardak", "Çivril", "Güney", "Honaz", "Kale", "Sarayköy", "Serinhisar", "Tavas"],
  },
  {
    name: "Diyarbakır",
    districts: ["Bağlar", "Kayapınar", "Sur", "Yenişehir", "Bismil", "Çermik", "Çınar", "Çüngüş", "Dicle", "Ergani", "Hani", "Hazro", "Kocaköy", "Kulp", "Lice", "Silvan"],
  },
  {
    name: "Düzce",
    districts: ["Merkez", "Akçakoca", "Cumayeri", "Çilimli", "Gölyaka", "Gümüşova", "Kaynaşlı", "Yığılca"],
  },
  {
    name: "Edirne",
    districts: ["Merkez", "Enez", "Havsa", "İpsala", "Keşan", "Lalapaşa", "Meriç", "Süloğlu", "Uzunköprü"],
  },
  {
    name: "Elazığ",
    districts: ["Merkez", "Ağın", "Alacakaya", "Arıcak", "Baskil", "Karakoçan", "Keban", "Kovancılar", "Maden", "Palu", "Sivrice"],
  },
  {
    name: "Erzincan",
    districts: ["Merkez", "Çayırlı", "İliç", "Kemah", "Kemaliye", "Otlukbeli", "Refahiye", "Tercan", "Üzümlü"],
  },
  {
    name: "Erzurum",
    districts: ["Aziziye", "Palandöken", "Yakutiye", "Aşkale", "Çat", "Hınıs", "Horasan", "İspir", "Karaçoban", "Karayazı", "Köprüköy", "Narman", "Oltu", "Olur", "Pasinler", "Pazaryolu", "Şenkaya", "Tekman", "Tortum", "Uzundere"],
  },
  {
    name: "Eskişehir",
    districts: ["Odunpazarı", "Tepebaşı", "Alpu", "Beylikova", "Çifteler", "Günyüzü", "Han", "İnönü", "Mahmudiye", "Mihalgazi", "Mihalıççık", "Sarıcakaya", "Seyitgazi", "Sivrihisar"],
  },
  {
    name: "Gaziantep",
    districts: ["Şahinbey", "Şehitkamil", "Araban", "İslahiye", "Karkamış", "Nizip", "Nurdağı", "Oğuzeli", "Yavuzeli"],
  },
  {
    name: "Giresun",
    districts: ["Merkez", "Alucra", "Bulancak", "Çamoluk", "Çanakçı", "Dereli", "Doğankent", "Espiye", "Eynesil", "Görele", "Güce", "Keşap", "Piraziz", "Şebinkarahisar", "Tirebolu", "Yağlıdere"],
  },
  {
    name: "Gümüşhane",
    districts: ["Merkez", "Kelkit", "Köse", "Kürtün", "Şiran", "Torul"],
  },
  {
    name: "Hakkari",
    districts: ["Merkez", "Çukurca", "Derecik", "Şemdinli", "Yüksekova"],
  },
  {
    name: "Hatay",
    districts: ["Antakya", "Defne", "İskenderun", "Arsuz", "Belen", "Dörtyol", "Erzin", "Hassa", "Kırıkhan", "Kumlu", "Payas", "Reyhanlı", "Samandağ", "Altınözü", "Yayladağı"],
  },
  {
    name: "Iğdır",
    districts: ["Merkez", "Aralık", "Karakoyunlu", "Tuzluca"],
  },
  {
    name: "Isparta",
    districts: ["Merkez", "Aksu", "Atabey", "Eğirdir", "Gelendost", "Gönen", "Keçiborlu", "Senirkent", "Sütçüler", "Şarkikaraağaç", "Uluborlu", "Yalvaç", "Yenişarbademli"],
  },
  {
    name: "İstanbul",
    districts: ["Kadıköy", "Beşiktaş", "Üsküdar", "Bakırköy", "Fatih", "Şişli", "Beyoğlu", "Ümraniye", "Pendik", "Kartal", "Maltepe", "Ataşehir", "Sancaktepe", "Sultanbeyli", "Eyüpsultan", "Bayrampaşa", "Zeytinburnu", "Bahçelievler", "Bağcılar", "Güngören", "Esenler", "Sultangazi", "Gaziosmanpaşa", "Kağıthane", "Sarıyer", "Beykoz", "Çekmeköy", "Şile", "Silivri", "Büyükçekmece", "Küçükçekmece", "Avcılar", "Başakşehir", "Esenyurt", "Beylikdüzü", "Arnavutköy", "Çatalca", "Adalar", "Tuzla"],
  },
  {
    name: "İzmir",
    districts: ["Konak", "Karşıyaka", "Bornova", "Buca", "Çiğli", "Bayraklı", "Gaziemir", "Narlıdere", "Balçova", "Güzelbahçe", "Aliağa", "Bayındır", "Bergama", "Beydağ", "Çeşme", "Dikili", "Foça", "Karaburun", "Kemalpaşa", "Kınık", "Kiraz", "Menderes", "Menemen", "Ödemiş", "Seferihisar", "Selçuk", "Tire", "Torbalı", "Urla"],
  },
  {
    name: "Kahramanmaraş",
    districts: ["Onikişubat", "Dulkadiroğlu", "Afşin", "Andırın", "Çağlayancerit", "Ekinözü", "Elbistan", "Göksun", "Nurhak", "Pazarcık", "Türkoğlu"],
  },
  {
    name: "Karabük",
    districts: ["Merkez", "Eflani", "Eskipazar", "Ovacık", "Safranbolu", "Yenice"],
  },
  {
    name: "Karaman",
    districts: ["Merkez", "Ayrancı", "Başyayla", "Ermenek", "Kazımkarabekir", "Sarıveliler"],
  },
  {
    name: "Kars",
    districts: ["Merkez", "Akyaka", "Arpaçay", "Digor", "Kağızman", "Sarıkamış", "Selim", "Susuz"],
  },
  {
    name: "Kastamonu",
    districts: ["Merkez", "Abana", "Ağlı", "Araç", "Azdavay", "Bozkurt", "Cide", "Çatalzeytin", "Daday", "Devrekani", "Doğanyurt", "Hanönü", "İhsangazi", "İnebolu", "Küre", "Pınarbaşı", "Seydiler", "Şenpazar", "Taşköprü", "Tosya"],
  },
  {
    name: "Kayseri",
    districts: ["Kocasinan", "Melikgazi", "Talas", "Akkışla", "Bünyan", "Develi", "Felahiye", "Hacılar", "İncesu", "Özvatan", "Pınarbaşı", "Sarıoğlan", "Sarız", "Tomarza", "Yahyalı", "Yeşilhisar"],
  },
  {
    name: "Kırıkkale",
    districts: ["Merkez", "Bahşılı", "Balışeyh", "Çelebi", "Delice", "Karakeçili", "Keskin", "Sulakyurt", "Yahşihan"],
  },
  {
    name: "Kırklareli",
    districts: ["Merkez", "Babaeski", "Demirköy", "Kofçaz", "Lüleburgaz", "Pehlivanköy", "Pınarhisar", "Vize"],
  },
  {
    name: "Kırşehir",
    districts: ["Merkez", "Akçakent", "Akpınar", "Boztepe", "Çiçekdağı", "Kaman", "Mucur"],
  },
  {
    name: "Kilis",
    districts: ["Merkez", "Elbeyli", "Musabeyli", "Polateli"],
  },
  {
    name: "Kocaeli",
    districts: ["İzmit", "Başiskele", "Çayırova", "Darıca", "Derince", "Dilovası", "Gebze", "Gölcük", "Kandıra", "Karamürsel", "Kartepe", "Körfez"],
  },
  {
    name: "Konya",
    districts: ["Selçuklu", "Karatay", "Meram", "Akşehir", "Beyşehir", "Bozkır", "Cihanbeyli", "Çumra", "Doğanhisar", "Ereğli", "Ilgın", "Kulu", "Seydişehir", "Yunak"],
  },
  {
    name: "Kütahya",
    districts: ["Merkez", "Altıntaş", "Aslanapa", "Çavdarhisar", "Domaniç", "Dumlupınar", "Emet", "Gediz", "Hisarcık", "Pazarlar", "Simav", "Şaphane", "Tavşanlı"],
  },
  {
    name: "Malatya",
    districts: ["Battalgazi", "Yeşilyurt", "Akçadağ", "Arapgir", "Arguvan", "Darende", "Doğanşehir", "Doğanyol", "Hekimhan", "Kale", "Kuluncak", "Pütürge", "Yazıhan"],
  },
  {
    name: "Manisa",
    districts: ["Şehzadeler", "Yunusemre", "Ahmetli", "Akhisar", "Alaşehir", "Demirci", "Gölmarmara", "Gördes", "Kırkağaç", "Köprübaşı", "Kula", "Salihli", "Sarıgöl", "Saruhanlı", "Selendi", "Soma", "Turgutlu"],
  },
  {
    name: "Mardin",
    districts: ["Artuklu", "Dargeçit", "Derik", "Kızıltepe", "Mazıdağı", "Midyat", "Nusaybin", "Ömerli", "Savur", "Yeşilli"],
  },
  {
    name: "Mersin",
    districts: ["Akdeniz", "Mezitli", "Toroslar", "Yenişehir", "Anamur", "Aydıncık", "Bozyazı", "Çamlıyayla", "Erdemli", "Gülnar", "Mut", "Silifke", "Tarsus"],
  },
  {
    name: "Muğla",
    districts: ["Bodrum", "Dalaman", "Datça", "Fethiye", "Kavaklıdere", "Köyceğiz", "Marmaris", "Menteşe", "Milas", "Ortaca", "Seydikemer", "Ula", "Yatağan"],
  },
  {
    name: "Muş",
    districts: ["Merkez", "Bulanık", "Hasköy", "Korkut", "Malazgirt", "Varto"],
  },
  {
    name: "Nevşehir",
    districts: ["Merkez", "Acıgöl", "Avanos", "Derinkuyu", "Gülşehir", "Hacıbektaş", "Kozaklı", "Ürgüp"],
  },
  {
    name: "Niğde",
    districts: ["Merkez", "Altunhisar", "Bor", "Çamardı", "Çiftlik", "Ulukışla"],
  },
  {
    name: "Ordu",
    districts: ["Altınordu", "Akkuş", "Aybastı", "Çamaş", "Çatalpınar", "Çaybaşı", "Fatsa", "Gölköy", "Gülyalı", "Gürgentepe", "İkizce", "Kabadüz", "Kabataş", "Korgan", "Kumru", "Mesudiye", "Perşembe", "Ulubey", "Ünye"],
  },
  {
    name: "Osmaniye",
    districts: ["Merkez", "Bahçe", "Düziçi", "Hasanbeyli", "Kadirli", "Sumbas", "Toprakkale"],
  },
  {
    name: "Rize",
    districts: ["Merkez", "Ardeşen", "Çamlıhemşin", "Çayeli", "Derepazarı", "Fındıklı", "Güneysu", "Hemşin", "İkizdere", "İyidere", "Kalkandere", "Pazar"],
  },
  {
    name: "Sakarya",
    districts: ["Adapazarı", "Akyazı", "Arifiye", "Erenler", "Ferizli", "Geyve", "Hendek", "Karapürçek", "Karasu", "Kaynarca", "Kocaali", "Pamukova", "Sapanca", "Serdivan", "Söğütlü", "Taraklı"],
  },
  {
    name: "Samsun",
    districts: ["Atakum", "İlkadım", "Canik", "Alaçam", "Asarcık", "Ayvacık", "Bafra", "Çarşamba", "Havza", "Kavak", "Ladik", "Ondokuzmayıs", "Salıpazarı", "Tekkeköy", "Terme", "Vezirköprü", "Yakakent"],
  },
  {
    name: "Siirt",
    districts: ["Merkez", "Baykan", "Eruh", "Kurtalan", "Pervari", "Şirvan", "Tillo"],
  },
  {
    name: "Sinop",
    districts: ["Merkez", "Ayancık", "Boyabat", "Dikmen", "Durağan", "Erfelek", "Gerze", "Saraydüzü", "Türkeli"],
  },
  {
    name: "Sivas",
    districts: ["Merkez", "Akıncılar", "Altınyayla", "Divriği", "Doğanşar", "Gemerek", "Gölova", "Gürün", "Hafik", "İmranlı", "Kangal", "Koyulhisar", "Suşehri", "Şarkışla", "Ulaş", "Yıldızeli", "Zara"],
  },
  {
    name: "Şanlıurfa",
    districts: ["Haliliye", "Eyyübiye", "Karaköprü", "Akçakale", "Birecik", "Bozova", "Ceylanpınar", "Halfeti", "Harran", "Hilvan", "Siverek", "Suruç", "Viranşehir"],
  },
  {
    name: "Şırnak",
    districts: ["Merkez", "Beytüşşebap", "Cizre", "Güçlükonak", "İdil", "Silopi", "Uludere"],
  },
  {
    name: "Tekirdağ",
    districts: ["Süleymanpaşa", "Çerkezköy", "Çorlu", "Ergene", "Hayrabolu", "Kapaklı", "Malkara", "Marmaraereğlisi", "Muratlı", "Saray", "Şarköy"],
  },
  {
    name: "Tokat",
    districts: ["Merkez", "Almus", "Artova", "Başçiftlik", "Erbaa", "Niksar", "Pazar", "Reşadiye", "Sulusaray", "Turhal", "Yeşilyurt", "Zile"],
  },
  {
    name: "Trabzon",
    districts: ["Ortahisar", "Akçaabat", "Araklı", "Arsin", "Beşikdüzü", "Çarşıbaşı", "Çaykara", "Dernekpazarı", "Düzköy", "Hayrat", "Köprübaşı", "Maçka", "Of", "Sürmene", "Şalpazarı", "Tonya", "Vakfıkebir", "Yomra"],
  },
  {
    name: "Tunceli",
    districts: ["Merkez", "Çemişgezek", "Hozat", "Mazgirt", "Nazımiye", "Ovacık", "Pertek", "Pülümür"],
  },
  {
    name: "Uşak",
    districts: ["Merkez", "Banaz", "Eşme", "Karahallı", "Sivaslı", "Ulubey"],
  },
  {
    name: "Van",
    districts: ["İpekyolu", "Tuşba", "Edremit", "Bahçesaray", "Başkale", "Çaldıran", "Çatak", "Erciş", "Gevaş", "Gürpınar", "Muradiye", "Özalp", "Saray"],
  },
  {
    name: "Yalova",
    districts: ["Merkez", "Altınova", "Armutlu", "Çınarcık", "Çiftlikköy", "Termal"],
  },
  {
    name: "Yozgat",
    districts: ["Merkez", "Akdağmadeni", "Aydıncık", "Boğazlıyan", "Çandır", "Çayıralan", "Çekerek", "Kadışehri", "Saraykent", "Sarıkaya", "Sorgun", "Şefaatli", "Yenifakılı", "Yerköy"],
  },
  {
    name: "Zonguldak",
    districts: ["Merkez", "Alaplı", "Çaycuma", "Devrek", "Ereğli", "Gökçebey", "Kilimli", "Kozlu"],
  },
];

// Düz liste: tüm il ve ilçeler "İl - İlçe" formatında.
export const ALL_LOCATIONS: string[] = PROVINCES.flatMap((p) =>
  p.districts.map((d) => `${p.name} - ${d}`),
);

// Sadece iller
export const PROVINCE_NAMES: string[] = PROVINCES.map((p) => p.name);

// İle göre ilçeler
export function getDistricts(province: string): string[] {
  const p = PROVINCES.find((x) => x.name === province);
  return p ? p.districts : [];
}
