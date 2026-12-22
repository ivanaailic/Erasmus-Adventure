import type { NewEnglishContent } from "./schema.js";

// Pomožna funkcija za ustvarjanje angleških izrazov
function expression(
  id: string,
  topic: string,
  english: string,
  slovenian: string
): NewEnglishContent {
  return {
    id,
    type: "expression",
    topic,
    english,
    slovenian,
  };
}

// Pomožna funkcija za ustvarjanje opisov krajev
function place(
  id: string,
  questionId: number,
  english: string
): NewEnglishContent {
  return {
    id,
    type: "place_description",
    topic: "geography",
    english,
    questionId,
  };
}

export const seedEnglishContents: NewEnglishContent[] = [

  // TRAVEL – potovanja in prevoz
  expression("travel-01", "travel",
    "I'd like to buy a return ticket.",
    "Rad bi kupil povratno vozovnico."),

  expression("travel-02", "travel",
    "Which platform does the train depart from?",
    "S katerega perona odpelje vlak?"),

  expression("travel-03", "travel",
    "Is there a direct connection to the airport?",
    "Ali obstaja neposredna povezava do letališča?"),

  expression("travel-04", "travel",
    "How long does the journey take?",
    "Kako dolgo traja potovanje?"),

  expression("travel-05", "travel",
    "Do I need to validate my ticket?",
    "Ali moram potrditi vozovnico?"),

  expression("travel-06", "travel",
    "Are there any discounts for students?",
    "Ali obstajajo popusti za študente?"),

  expression("travel-07", "travel",
    "My flight has been delayed.",
    "Moj let ima zamudo."),

  expression("travel-08", "travel",
    "Where can I leave my luggage?",
    "Kje lahko pustim svojo prtljago?"),

  expression("travel-09", "travel",
    "Could you recommend the cheapest route?",
    "Ali mi lahko priporočite najcenejšo pot?"),

  expression("travel-10", "travel",
    "I'd like to change my reservation.",
    "Rad bi spremenil svojo rezervacijo."),


  // UNIVERSITY – študij in fakulteta
  expression("university-01", "university",
    "Where does the lecture take place?",
    "Kje poteka predavanje?"),

  expression("university-02", "university",
    "How can I register for this course?",
    "Kako se lahko prijavim na ta predmet?"),

  expression("university-03", "university",
    "When is the assignment due?",
    "Kdaj je rok za oddajo naloge?"),

  expression("university-04", "university",
    "How many credits is this course worth?",
    "Koliko kreditnih točk je vreden ta predmet?"),

  expression("university-05", "university",
    "Could you explain the assessment criteria?",
    "Ali lahko pojasnite merila ocenjevanja?"),

  expression("university-06", "university",
    "I would like to arrange a meeting with my supervisor.",
    "Rad bi se dogovoril za sestanek z mentorjem."),

  expression("university-07", "university",
    "Is attendance compulsory?",
    "Ali je prisotnost obvezna?"),

  expression("university-08", "university",
    "Where can I access the course materials?",
    "Kje lahko dostopam do učnega gradiva?"),

  expression("university-09", "university",
    "I am currently studying abroad.",
    "Trenutno študiram v tujini."),

  expression("university-10", "university",
    "Could I request an extension for this assignment?",
    "Ali lahko zaprosim za podaljšanje roka za to nalogo?"),


  // FOOD – hrana in restavracije
  expression("food-01", "food",
    "Could I have the menu, please?",
    "Ali lahko dobim jedilni list, prosim?"),

  expression("food-02", "food",
    "Do you have any vegetarian options?",
    "Ali imate vegetarijanske jedi?"),

  expression("food-03", "food",
    "Does this dish contain nuts?",
    "Ali ta jed vsebuje oreščke?"),

  expression("food-04", "food",
    "Could we have separate bills?",
    "Ali lahko dobimo ločene račune?"),

  expression("food-05", "food",
    "What would you recommend from the local cuisine?",
    "Kaj bi priporočili iz lokalne kuhinje?"),

  expression("food-06", "food",
    "Is tap water safe to drink?",
    "Ali je voda iz pipe primerna za pitje?"),

  expression("food-07", "food",
    "I'd like to order something to take away.",
    "Rad bi naročil nekaj za s seboj."),

  expression("food-08", "food",
    "Could you prepare this without cheese?",
    "Ali lahko to pripravite brez sira?"),

  expression("food-09", "food",
    "Is there a student meal discount?",
    "Ali obstaja študentski popust za obroke?"),

  expression("food-10", "food",
    "Could I pay by card?",
    "Ali lahko plačam s kartico?"),


  // ACCOMMODATION – nastanitev
  expression("accommodation-01", "accommodation",
    "Is electricity included in the rent?",
    "Ali je elektrika vključena v najemnino?"),

  expression("accommodation-02", "accommodation",
    "How much is the security deposit?",
    "Koliko znaša varščina?"),

  expression("accommodation-03", "accommodation",
    "Is the apartment fully furnished?",
    "Ali je stanovanje popolnoma opremljeno?"),

  expression("accommodation-04", "accommodation",
    "When can I move into the apartment?",
    "Kdaj se lahko vselim v stanovanje?"),

  expression("accommodation-05", "accommodation",
    "Is there a washing machine available?",
    "Ali je na voljo pralni stroj?"),

  expression("accommodation-06", "accommodation",
    "How far is the accommodation from the university?",
    "Kako daleč je nastanitev od univerze?"),

  expression("accommodation-07", "accommodation",
    "Could I see the rental agreement?",
    "Ali lahko vidim najemno pogodbo?"),

  expression("accommodation-08", "accommodation",
    "The heating is not working properly.",
    "Ogrevanje ne deluje pravilno."),

  expression("accommodation-09", "accommodation",
    "Are overnight guests allowed?",
    "Ali so dovoljeni gostje, ki prenočijo?"),

  expression("accommodation-10", "accommodation",
    "Who should I contact in case of a problem?",
    "Na koga se lahko obrnem v primeru težav?"),


  // EVERYDAY – vsakodnevna komunikacija
  expression("everyday-01", "everyday",
    "Could you tell me how to get to the city centre?",
    "Ali mi lahko poveste, kako pridem do središča mesta?"),

  expression("everyday-02", "everyday",
    "Would you mind speaking a little more slowly?",
    "Ali bi lahko govorili nekoliko počasneje?"),

  expression("everyday-03", "everyday",
    "Where is the nearest pharmacy?",
    "Kje je najbližja lekarna?"),

  expression("everyday-04", "everyday",
    "I would like to open a bank account.",
    "Rad bi odprl bančni račun."),

  expression("everyday-05", "everyday",
    "Could you help me fill in this form?",
    "Ali mi lahko pomagate izpolniti ta obrazec?"),

  expression("everyday-06", "everyday",
    "What time does the shop close?",
    "Ob kateri uri se trgovina zapre?"),

  expression("everyday-07", "everyday",
    "I'm looking for an affordable mobile phone plan.",
    "Iščem cenovno ugoden mobilni paket."),

  expression("everyday-08", "everyday",
    "Would you like to join us for coffee?",
    "Bi se nam pridružil na kavi?"),

  expression("everyday-09", "everyday",
    "I'm still getting used to living here.",
    "Še vedno se privajam na življenje tukaj."),

  expression("everyday-10", "everyday",
    "Could you repeat what you just said?",
    "Ali lahko ponovite, kar ste pravkar povedali?"),


  // CULTURE – kultura in znamenitosti
  expression("culture-01", "culture",
    "What are the most famous landmarks in this city?",
    "Katere so najbolj znane znamenitosti tega mesta?"),

  expression("culture-02", "culture",
    "Are there any traditional festivals this month?",
    "Ali so ta mesec kakšni tradicionalni festivali?"),

  expression("culture-03", "culture",
    "Is admission to the museum free for students?",
    "Ali je vstop v muzej za študente brezplačen?"),

  expression("culture-04", "culture",
    "I'd like to learn more about local customs.",
    "Rad bi izvedel več o lokalnih običajih."),

  expression("culture-05", "culture",
    "When was this historical building constructed?",
    "Kdaj je bila zgrajena ta zgodovinska stavba?"),

  expression("culture-06", "culture",
    "Are guided tours available in English?",
    "Ali so na voljo vodeni ogledi v angleščini?"),

  expression("culture-07", "culture",
    "What is this region particularly famous for?",
    "Po čem je ta regija še posebej znana?"),

  expression("culture-08", "culture",
    "I'd like to experience the local traditions.",
    "Rad bi spoznal lokalne tradicije."),

  expression("culture-09", "culture",
    "Is photography permitted inside the museum?",
    "Ali je fotografiranje v muzeju dovoljeno?"),

  expression("culture-10", "culture",
    "Could you recommend a cultural event worth attending?",
    "Ali lahko priporočite kulturni dogodek, ki ga je vredno obiskati?"),


  // GEOGRAPHY – opisi evropskih mest

  // Ljubljana
  place("geography-ljubljana-01", 1001,
    "This European capital is known for its Dragon Bridge and a castle overlooking the old town."),

  place("geography-ljubljana-02", 1001,
    "The Ljubljanica River flows through this capital of Slovenia."),

  // Paris
  place("geography-paris-01", 1002,
    "This capital is famous for the Eiffel Tower and the Louvre Museum."),

  place("geography-paris-02", 1002,
    "Located on the River Seine, this city is internationally recognised for fashion and art."),

  // Madrid
  place("geography-madrid-01", 1003,
    "This Spanish capital is home to the Prado Museum and the Royal Palace."),

  place("geography-madrid-02", 1003,
    "Located in central Spain, this city is famous for its lively squares and football clubs."),

  // Rome
  place("geography-rome-01", 1004,
    "This Italian capital contains the Colosseum and numerous ancient monuments."),

  place("geography-rome-02", 1004,
    "Often called the Eternal City, it surrounds the independent state of Vatican City."),

  // Berlin
  place("geography-berlin-01", 1005,
    "This German capital is known for the Brandenburg Gate and the remains of a historic wall."),

  place("geography-berlin-02", 1005,
    "Once divided into eastern and western sectors, this city became a symbol of German reunification."),

  // Vienna
  place("geography-vienna-01", 1006,
    "This Austrian capital is famous for classical music and Schönbrunn Palace."),

  place("geography-vienna-02", 1006,
    "Located on the Danube, this city is associated with Mozart, imperial architecture and coffee houses."),

  // Warsaw
  place("geography-warsaw-01", 1008,
    "This Polish capital is known for its reconstructed Old Town and the Palace of Culture and Science."),

  place("geography-warsaw-02", 1008,
    "The Vistula River flows through this city, which was extensively rebuilt after the Second World War."),

  // Budapest
  place("geography-budapest-01", 1009,
    "This Hungarian capital is divided by the Danube and connected by several historic bridges."),

  place("geography-budapest-02", 1009,
    "This city is famous for its thermal baths and impressive parliament building."),

  // Prague
  place("geography-prague-01", 1010,
    "This Czech capital is famous for Charles Bridge and its medieval astronomical clock."),

  place("geography-prague-02", 1010,
    "The Vltava River flows through this historic city, which is overlooked by a large castle."),

  // Bratislava
  place("geography-bratislava-01", 1011,
    "This Slovak capital lies close to the borders of Austria and Hungary."),

  place("geography-bratislava-02", 1011,
    "A distinctive white castle overlooks the Danube in this Central European capital."),

  // Zagreb
  place("geography-zagreb-01", 1012,
    "This Croatian capital is known for its historic Upper Town and colourful market."),

  place("geography-zagreb-02", 1012,
    "Located near the Sava River, this city is home to St Mark's Church with its colourful tiled roof."),

  // Belgrade
  place("geography-belgrade-01", 1013,
    "This Serbian capital lies at the meeting point of the Sava and Danube rivers."),

  place("geography-belgrade-02", 1013,
    "The historic Kalemegdan Fortress overlooks two rivers in this Balkan capital."),

  // Sarajevo
  place("geography-sarajevo-01", 1014,
    "This capital of Bosnia and Herzegovina is surrounded by mountains and known for its cultural diversity."),

  place("geography-sarajevo-02", 1014,
    "The historic Baščaršija district and the Miljacka River are located in this city."),

  // Athens
  place("geography-athens-01", 1019,
    "This Greek capital is home to the Acropolis and the Parthenon."),

  place("geography-athens-02", 1019,
    "This ancient city is widely associated with the development of democracy and Western philosophy."),

  // Stockholm
  place("geography-stockholm-01", 1030,
    "This Swedish capital is spread across numerous islands connected by bridges."),

  place("geography-stockholm-02", 1030,
    "The historic district of Gamla Stan is located in this Scandinavian capital."),

  // Copenhagen
  place("geography-copenhagen-01", 1032,
    "This Danish capital is known for its colourful Nyhavn waterfront and cycling culture."),

  place("geography-copenhagen-02", 1032,
    "The Little Mermaid statue and Tivoli Gardens are famous attractions in this city."),

  // London
  place("geography-london-01", 1035,
    "This capital is famous for Big Ben, Buckingham Palace and Tower Bridge."),

  place("geography-london-02", 1035,
    "The River Thames flows through this major European centre of finance and culture."),

  // Amsterdam
  place("geography-amsterdam-01", 1036,
    "This Dutch capital is famous for its canals, narrow houses and cycling culture."),

  place("geography-amsterdam-02", 1036,
    "The Van Gogh Museum and the Anne Frank House are located in this city."),

  // Lisbon
  place("geography-lisbon-01", 1039,
    "This Portuguese capital is known for its historic yellow trams and steep streets."),

  place("geography-lisbon-02", 1039,
    "Located near the mouth of the Tagus River, this city is famous for Belém Tower."),

  // Barcelona
  place("geography-barcelona-01", 3004,
    "This Mediterranean city is famous for the Sagrada Família and the architecture of Antoni Gaudí."),

  place("geography-barcelona-02", 3004,
    "Located in Catalonia, this Spanish city hosted the 1992 Summer Olympic Games."),
];