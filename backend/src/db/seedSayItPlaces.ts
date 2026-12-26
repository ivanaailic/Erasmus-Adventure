import type { NewEnglishContent } from "./schema.js";

// Angleška imena mest in držav za igro Say it: Europe
export const SAY_IT_CITIES_TOPIC = "say_it_cities";
export const SAY_IT_COUNTRIES_TOPIC = "say_it_countries";

type SayItPlace = {
  id: string;
  topic: string;
  english: string;
  // Ime v lokalnem jeziku, pri grščini in cirilici z latiničnim prepisom.
  // Ostane samo v tej datoteki, ker tabela english_contents zanj nima stolpca.
  localName: string;
  slovenian: string;
  // Obstoječe vprašanje z lokacijo na zemljevidu, null, če ga ni
  questionId: number | null;
};

// Pomožna funkcija za ustvarjanje imen mest
function city(
  slug: string,
  english: string,
  localName: string,
  slovenian: string,
  questionId: number | null = null
): SayItPlace {
  return { id: `say-it-city-${slug}`, topic: SAY_IT_CITIES_TOPIC, english, localName, slovenian, questionId };
}

// Pomožna funkcija za ustvarjanje imen držav
function country(
  slug: string,
  english: string,
  localName: string,
  slovenian: string,
  questionId: number
): SayItPlace {
  return { id: `say-it-country-${slug}`, topic: SAY_IT_COUNTRIES_TOPIC, english, localName, slovenian, questionId };
}

// Samo imena, ki se od lokalnih razlikujejo bolj kot po naglasnih znamenjih (zato ni npr. Zurich – Zürich)
export const sayItPlaces: SayItPlace[] = [
  // MESTA – z lokacijo v obstoječih vprašanjih
  city("rome", "Rome", "Roma", "Rim", 1004),
  city("vienna", "Vienna", "Wien", "Dunaj", 1006),
  city("warsaw", "Warsaw", "Warszawa", "Varšava", 1008),
  city("prague", "Prague", "Praha", "Praga", 1010),
  city("belgrade", "Belgrade", "Београд (Beograd)", "Beograd", 1013),
  city("athens", "Athens", "Αθήνα (Athína)", "Atene", 1019),
  city("bucharest", "Bucharest", "București", "Bukarešta", 1021),
  city("moscow", "Moscow", "Москва (Moskva)", "Moskva", 1025),
  city("copenhagen", "Copenhagen", "København", "København", 1032),
  city("brussels", "Brussels", "Bruxelles / Brussel", "Bruselj", 1037),
  city("lisbon", "Lisbon", "Lisboa", "Lizbona", 1039),
  city("milan", "Milan", "Milano", "Milano", 3003),
  city("munich", "Munich", "München", "München", 3005),
  city("cologne", "Cologne", "Köln", "Köln", 3008),
  city("naples", "Naples", "Napoli", "Neapelj", 3011),
  city("turin", "Turin", "Torino", "Torino", 3012),
  city("venice", "Venice", "Venezia", "Benetke", 3013),
  city("antwerp", "Antwerp", "Antwerpen", "Antwerpen", 3018),
  city("geneva", "Geneva", "Genève", "Ženeva", 3020),
  city("gothenburg", "Gothenburg", "Göteborg", "Göteborg", 3021),
  city("seville", "Seville", "Sevilla", "Sevilla", 3030),
  city("florence", "Florence", "Firenze", "Firence", 3035),

  // MESTA – brez obstoječega vprašanja
  city("nuremberg", "Nuremberg", "Nürnberg", "Nürnberg"),
  city("the-hague", "The Hague", "Den Haag", "Haag"),
  city("bruges", "Bruges", "Brugge", "Brugge"),
  city("ghent", "Ghent", "Gent", "Gent"),
  city("genoa", "Genoa", "Genova", "Genova"),
  city("padua", "Padua", "Padova", "Padova"),
  city("lucerne", "Lucerne", "Luzern", "Luzern"),
  city("pilsen", "Pilsen", "Plzeň", "Plzen"),

  // DRŽAVE
  country("slovenia", "Slovenia", "Slovenija", "Slovenija", 2001),
  country("spain", "Spain", "España", "Španija", 2003),
  country("italy", "Italy", "Italia", "Italija", 2004),
  country("switzerland", "Switzerland", "Schweiz / Suisse / Svizzera / Svizra", "Švica", 2005),
  country("poland", "Poland", "Polska", "Poljska", 2006),
  country("hungary", "Hungary", "Magyarország", "Madžarska", 2007),
  country("norway", "Norway", "Norge / Noreg", "Norveška", 2008),
  country("iceland", "Iceland", "Ísland", "Islandija", 2009),
  country("greece", "Greece", "Ελλάδα (Elláda)", "Grčija", 2010),
  country("ukraine", "Ukraine", "Україна (Ukraina)", "Ukrajina", 2011),
  country("austria", "Austria", "Österreich", "Avstrija", 2012),
  country("croatia", "Croatia", "Hrvatska", "Hrvaška", 2013),
  country("belgium", "Belgium", "België / Belgique / Belgien", "Belgija", 2014),
  country("lithuania", "Lithuania", "Lietuva", "Litva", 2015),
  country("serbia", "Serbia", "Србија (Srbija)", "Srbija", 2019),
  country("luxembourg", "Luxembourg", "Lëtzebuerg", "Luksemburg", 2020),
  country("netherlands", "The Netherlands", "Nederland", "Nizozemska", 2021),
  country("ireland", "Ireland", "Éire", "Irska", 2023),
  country("denmark", "Denmark", "Danmark", "Danska", 2024),
  country("sweden", "Sweden", "Sverige", "Švedska", 2025),
  country("finland", "Finland", "Suomi", "Finska", 2030),
  country("albania", "Albania", "Shqipëria", "Albanija", 2031),
  country("north-macedonia", "North Macedonia", "Северна Македонија (Severna Makedonija)", "Severna Makedonija", 2032),
  country("latvia", "Latvia", "Latvija", "Latvija", 2035),
  country("estonia", "Estonia", "Eesti", "Estonija", 2036),
  country("montenegro", "Montenegro", "Crna Gora", "Črna gora", 2039),
  country("germany", "Germany", "Deutschland", "Nemčija", 2041),
  country("czechia", "Czechia", "Česko", "Češka", 2042),
  country("slovakia", "Slovakia", "Slovensko", "Slovaška", 2043),
  country("cyprus", "Cyprus", "Κύπρος (Kýpros) / Kıbrıs", "Ciper", 2046),
];

// Zapisi za tabelo english_contents, brez lokalnega imena
export const seedSayItPlaces: NewEnglishContent[] = sayItPlaces.map(
  ({ id, topic, english, slovenian, questionId }) => ({
    id,
    type: "expression",
    topic,
    english,
    slovenian,
    questionId,
  })
);
