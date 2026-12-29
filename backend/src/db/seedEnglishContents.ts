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

// Kratki opisi za igro Listen and find
export const LISTEN_AND_FIND_TOPIC = "geography";
// Daljši opisi na ravni B2 za igro Read and locate
export const READ_AND_LOCATE_TOPIC = "read_and_locate";
// Povedi za igro Build a sentence
export const BUILD_A_SENTENCE_TOPIC = "build_a_sentence";
// Teme vsakdanjih fraz za igro Say it: Europe; imena krajev so v seedSayItPlaces.ts
export const SAY_IT_PHRASE_TOPICS = [
  "travel",
  "university",
  "food",
  "accommodation",
  "everyday",
  "culture",
  "health",
  "social",
  "directions",
  "shopping",
];

// Pomožna funkcija za ustvarjanje opisov krajev
function place(
  id: string,
  questionId: number,
  english: string,
  topic: string = LISTEN_AND_FIND_TOPIC
): NewEnglishContent {
  return {
    id,
    type: "place_description",
    topic,
    english,
    questionId,
  };
}
// Pomožna funkcija za ustvarjanje povedi za igro Build a sentence
function sentence(
  id: string,
  english: string,
  slovenian: string,
  acceptedOrders: string[] = []
): NewEnglishContent {
  return {
    id,
    type: "sentence",
    topic: BUILD_A_SENTENCE_TOPIC,
    english,
    slovenian,
    acceptedOrders,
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


  // HEALTH – zdravje in nujni primeri
  expression("health-01", "health",
    "I'd like to make an appointment with a doctor.",
    "Rad bi se naročil pri zdravniku."),

  expression("health-02", "health",
    "I've had a sore throat since yesterday.",
    "Od včeraj me boli grlo."),

  expression("health-03", "health",
    "I'm allergic to penicillin.",
    "Alergičen sem na penicilin."),

  expression("health-04", "health",
    "Do I need a prescription for this medicine?",
    "Ali za to zdravilo potrebujem recept?"),

  expression("health-05", "health",
    "How often should I take these tablets?",
    "Kako pogosto naj jemljem te tablete?"),

  expression("health-06", "health",
    "Do you accept the European Health Insurance Card?",
    "Ali sprejemate evropsko kartico zdravstvenega zavarovanja?"),

  expression("health-07", "health",
    "Could you call an ambulance, please?",
    "Ali lahko pokličete rešilca, prosim?"),

  expression("health-08", "health",
    "There's been an accident, and someone is injured.",
    "Zgodila se je nesreča in nekdo je poškodovan."),

  expression("health-09", "health",
    "Where is the nearest accident and emergency department?",
    "Kje je najbližji urgentni oddelek?"),

  expression("health-10", "health",
    "My wallet has been stolen, and I need to report it to the police.",
    "Ukradli so mi denarnico in to moram prijaviti policiji."),


  // SOCIAL – spoznavanje novih ljudi
  expression("social-01", "social",
    "I don't think we've met before.",
    "Mislim, da se še ne poznava."),

  expression("social-02", "social",
    "What are you studying here?",
    "Kaj študiraš tukaj?"),

  expression("social-03", "social",
    "How long are you staying in the city?",
    "Kako dolgo ostaneš v mestu?"),

  expression("social-04", "social",
    "I'm here on an Erasmus exchange for one semester.",
    "Tukaj sem en semester na izmenjavi Erasmus."),

  expression("social-05", "social",
    "Do you fancy going out this evening?",
    "Bi šel nocoj ven?"),

  expression("social-06", "social",
    "Shall we exchange phone numbers?",
    "Si izmenjava telefonski številki?"),

  expression("social-07", "social",
    "What do you usually do in your free time?",
    "Kaj običajno počneš v prostem času?"),

  expression("social-08", "social",
    "It was lovely to meet you, and I hope to see you again soon.",
    "Lepo te je bilo spoznati in upam, da se kmalu spet vidiva."),


  // DIRECTIONS – spraševanje za pot
  expression("directions-01", "directions",
    "Excuse me, I think I'm lost.",
    "Oprostite, mislim, da sem se izgubil."),

  expression("directions-02", "directions",
    "Is it within walking distance?",
    "Ali se da tja priti peš?"),

  expression("directions-03", "directions",
    "Should I turn left or right at the traffic lights?",
    "Ali naj pri semaforju zavijem levo ali desno?"),

  expression("directions-04", "directions",
    "Could you show me where we are on the map?",
    "Ali mi lahko na zemljevidu pokažete, kje smo?"),

  expression("directions-05", "directions",
    "Which bus stop is closest to the university library?",
    "Katera avtobusna postaja je najbližja univerzitetni knjižnici?"),

  expression("directions-06", "directions",
    "Am I going the right way to the railway station?",
    "Ali grem v pravo smer proti železniški postaji?"),


  // SHOPPING – nakupovanje
  expression("shopping-01", "shopping",
    "Could I try this on in a larger size?",
    "Ali lahko to pomerim v večji številki?"),

  expression("shopping-02", "shopping",
    "I'm just looking, thank you.",
    "Samo gledam, hvala."),

  expression("shopping-03", "shopping",
    "I'd like to return this because it doesn't fit.",
    "Rad bi to vrnil, ker mi ni prav."),

  expression("shopping-04", "shopping",
    "Could I have a receipt, please?",
    "Ali lahko dobim račun, prosim?"),

  expression("shopping-05", "shopping",
    "Is this item still on sale?",
    "Ali je ta izdelek še vedno znižan?"),

  expression("shopping-06", "shopping",
    "Do you have this in a different colour?",
    "Ali imate to v drugi barvi?"),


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

  // READ AND LOCATE – daljši opisi mest in regij (B2)
  // Koordinate pravilne lokacije so v povezanem vprašanju (questionId)

  // Mesta

  // Bologna, Italija
  place("read-bologna-01", 3034,
    "Home to what is widely regarded as the oldest university in continuous operation, this northern Italian city has been shaped by student life since the Middle Ages. Its long covered walkways, known as porticoes, were added to the UNESCO World Heritage List in 2021. Two medieval towers, both leaning noticeably, rise above the historic centre.",
    READ_AND_LOCATE_TOPIC),

  // Firence, Italija
  place("read-florence-01", 3035,
    "Closely associated with the wealthy Medici family, this Italian city played a leading role in the Renaissance. Visitors come to see Michelangelo's David, the paintings in the Uffizi Gallery and the enormous cathedral dome designed by Brunelleschi.",
    READ_AND_LOCATE_TOPIC),

  // Krakov, Poljska
  place("read-krakow-01", 3016,
    "Nicolaus Copernicus studied in this city, whose university was founded in 1364 and is the oldest in Poland. Every hour, a trumpet melody is played from the tower of a church on the main square and breaks off suddenly. According to legend, this recalls a watchman who was warning the inhabitants of a Mongol attack.",
    READ_AND_LOCATE_TOPIC),

  // Granada, Španija
  place("read-granada-01", 3032,
    "This Spanish city was the capital of the last Muslim state on the Iberian Peninsula, which surrendered in 1492. The Alhambra, a magnificent palace and fortress complex, still overlooks its streets. The local university was founded in 1531, and the mountains of the Sierra Nevada are only a short journey away.",
    READ_AND_LOCATE_TOPIC),

  // Sevilla, Španija
  place("read-seville-01", 3030,
    "The university in this southern Spanish city occupies a former royal tobacco factory, which is linked to the story of the opera Carmen. The tomb of Christopher Columbus can be seen in the vast Gothic cathedral nearby. Its bell tower, the Giralda, was originally the minaret of a mosque.",
    READ_AND_LOCATE_TOPIC),

  // Valencia, Španija
  place("read-valencia-01", 3029,
    "After a disastrous flood in 1957, the river that ran through this Spanish city was diverted and its old bed was turned into a long public park. At one end stands the futuristic City of Arts and Sciences. Every March, huge figures are displayed in the streets and then burned during the festival of Las Fallas.",
    READ_AND_LOCATE_TOPIC),

  // Bilbao, Španija
  place("read-bilbao-01", 3033,
    "Once known mainly for its port and heavy industry, this city in the Basque Country changed its image dramatically at the end of the twentieth century. The turning point was the opening in 1997 of a Guggenheim Museum designed by Frank Gehry. The building, covered in shining titanium, stands beside the River Nervión.",
    READ_AND_LOCATE_TOPIC),

  // Porto, Portugalska
  place("read-porto-01", 3023,
    "This Portuguese city lies on the River Douro, opposite the cellars where a famous sweet fortified wine is traditionally aged. The two banks are connected by a double-deck iron bridge that opened in 1886. In São Bento railway station, around 20,000 painted tiles illustrate scenes from the country's history.",
    READ_AND_LOCATE_TOPIC),

  // Salzburg, Avstrija
  place("read-salzburg-01", 3042,
    "Mozart was born in this Austrian city in 1756, and his birthplace attracts visitors from all over the world. A major festival of music and drama has been held here since 1920. The city and its surroundings also provided many of the locations for the film The Sound of Music.",
    READ_AND_LOCATE_TOPIC),

  // Gradec, Avstrija
  place("read-graz-01", 3043,
    "The second-oldest university in Austria was founded in this city in 1585. On the hill above the old town stands a clock tower whose hands seem to be reversed, because the longer one shows the hours. A rounded blue art museum, nicknamed the Friendly Alien, opened here in 2003.",
    READ_AND_LOCATE_TOPIC),

  // Brno, Češka
  place("read-brno-01", 3044,
    "In the garden of an abbey in this Moravian city, Gregor Mendel carried out the experiments with peas that laid the foundations of genetics. The city is also home to Masaryk University, established in 1919. Admirers of modern architecture come to see Villa Tugendhat, which is a UNESCO World Heritage Site.",
    READ_AND_LOCATE_TOPIC),

  // Edinburg, Združeno kraljestvo
  place("read-edinburgh-01", 3015,
    "A castle on a rocky cliff dominates the skyline of this Scottish city, while an extinct volcano called Arthur's Seat offers views over its rooftops. The university was founded by the town council in 1583. Every August, thousands of performers arrive for the Fringe, one of the largest arts festivals in the world.",
    READ_AND_LOCATE_TOPIC),

  // Toulouse, Francija
  place("read-toulouse-01", 3039,
    "Often called the Pink City because of its terracotta brick buildings, this place in south-western France has had a university since 1229. Today it is a leading centre of the European aerospace industry and is closely associated with Airbus. The historic Canal du Midi links it to the Mediterranean Sea.",
    READ_AND_LOCATE_TOPIC),

  // Lyon, Francija
  place("read-lyon-01", 3010,
    "Hidden passageways called traboules run between the buildings of this French city, where they were once used by silk workers. The Lumière brothers made one of the first films in history here in 1895. Every December, a festival of lights illuminates the streets and the banks of the Rhône and the Saône.",
    READ_AND_LOCATE_TOPIC),

  // Leipzig, Nemčija
  place("read-leipzig-01", 3041,
    "Johann Sebastian Bach was responsible for church music in this German city from 1723 until his death in 1750. Its university, founded in 1409, is among the oldest in the country. In the autumn of 1989, peaceful Monday demonstrations that began at St Nicholas Church helped to bring down the East German government.",
    READ_AND_LOCATE_TOPIC),

  // Köln, Nemčija
  place("read-cologne-01", 3008,
    "Work on the Gothic cathedral of this German city on the Rhine began in 1248, but the building was not completed until 1880. A light perfume that was first produced here in 1709 carries the city's name around the world. The city is also famous for its lively carnival and has one of the largest universities in Germany.",
    READ_AND_LOCATE_TOPIC),

  // Göteborg, Švedska
  place("read-gothenburg-01", 3021,
    "Founded in 1621, this port on the west coast of Sweden was planned with the help of Dutch engineers, which explains its canals. The car manufacturer Volvo was established here in 1927. The city is also known for Liseberg, a popular amusement park, and for Chalmers University of Technology.",
    READ_AND_LOCATE_TOPIC),

  // Solun, Grčija
  place("read-thessaloniki-01", 3022,
    "Greece's largest university, named after the philosopher Aristotle, is located in this northern port. The White Tower on the seafront is the city's best-known symbol and now houses a museum. Not far away, a Roman arch celebrates the victory of Emperor Galerius over the Persians.",
    READ_AND_LOCATE_TOPIC),

  // Maribor, Slovenija
  place("read-maribor-01", 3024,
    "A grapevine that is more than 400 years old and still bears fruit grows on the front of a house in this Slovenian city. The old town lies on the River Drava, close to the ski slopes of Pohorje. The city has had its own university since 1975 and was a European Capital of Culture in 2012.",
    READ_AND_LOCATE_TOPIC),

  // Split, Hrvaška
  place("read-split-01", 3025,
    "The old centre of this Croatian port grew up inside a palace built for the Roman emperor Diocletian, who retired there in the year 305. People still live, work and meet for coffee within its ancient walls. The complex has been a UNESCO World Heritage Site since 1979.",
    READ_AND_LOCATE_TOPIC),

  // Prestolnice

  // Dublin, Irska
  place("read-dublin-01", 1034,
    "Trinity College, founded in 1592, attracts visitors to this capital with the Book of Kells, a richly decorated medieval manuscript. James Joyce set his novel Ulysses here, and readers celebrate the book every year on 16 June. The River Liffey divides the city into a northern and a southern part.",
    READ_AND_LOCATE_TOPIC),

  // Vilna, Litva
  place("read-vilnius-01", 1028,
    "This Baltic capital is known for its baroque old town and for a university that dates back to 1579. A tower named after Grand Duke Gediminas looks down on the centre from a hill. Across a small river, the artists' district of Užupis jokingly declared itself an independent republic with its own constitution.",
    READ_AND_LOCATE_TOPIC),

  // Talin, Estonija
  place("read-tallinn-01", 1027,
    "Remarkably well-preserved walls and towers surround the old town of this capital, which was once the northernmost member of the Hanseatic League. In 1988, huge crowds gathered at its Song Festival Grounds and sang patriotic songs. These events gave the Singing Revolution its name and helped the country to regain its independence.",
    READ_AND_LOCATE_TOPIC),

  // Riga, Latvija
  place("read-riga-01", 1026,
    "About a third of the buildings in the centre of this Baltic capital are in the Art Nouveau style, many of them with richly decorated façades. Its central market occupies enormous halls that were built using former airship hangars. The city lies on the River Daugava, not far from the point where it reaches the sea.",
    READ_AND_LOCATE_TOPIC),

  // Helsinki, Finska
  place("read-helsinki-01", 1029,
    "This Nordic capital hosted the Summer Olympic Games in 1952. The country's oldest university was moved here after a great fire destroyed much of Turku in 1827. Visitors can take a short ferry ride to Suomenlinna, an eighteenth-century sea fortress spread over several islands.",
    READ_AND_LOCATE_TOPIC),

  // Bruselj, Belgija
  place("read-brussels-01", 1037,
    "The Atomium, a giant model of an iron crystal, was built in this capital for the 1958 World's Fair. The European Commission has its headquarters here, so students of politics and law often come for internships. Fans of comics can follow a route of colourful murals featuring Tintin and other characters.",
    READ_AND_LOCATE_TOPIC),

  // Bern, Švica
  place("read-bern-01", 1007,
    "Albert Einstein was working at the patent office in this city when he published his special theory of relativity in 1905. The medieval old town, with its long sandstone arcades, lies inside a sharp bend of the River Aare. A bear appears on the city's coat of arms, and live bears are kept in a park beside the river.",
    READ_AND_LOCATE_TOPIC),

  // Reykjavik, Islandija
  place("read-reykjavik-01", 1033,
    "In 1986, Ronald Reagan and Mikhail Gorbachev met in a white wooden house in this capital to discuss nuclear disarmament. The city's most striking landmark is a tall church whose front resembles columns of volcanic basalt. It is the northernmost capital of any independent country.",
    READ_AND_LOCATE_TOPIC),

  // Valletta, Malta
  place("read-valletta-01", 1040,
    "The Knights of St John began building this fortified capital in 1566, after surviving a long Ottoman siege. Its richly decorated co-cathedral contains The Beheading of Saint John the Baptist, the only painting that Caravaggio is known to have signed. It is the smallest capital city in the European Union.",
    READ_AND_LOCATE_TOPIC),

  // Regije

  // Sicilija, Italija
  place("read-sicily-01", 6004,
    "Mount Etna, the highest active volcano in Europe, dominates the eastern part of this Italian region. The University of Catania, founded in 1434, is the oldest in the region. Ancient Greek temples near Agrigento and Arab-Norman churches in Palermo show how many cultures have left their mark here.",
    READ_AND_LOCATE_TOPIC),

  // Sardinija, Italija
  place("read-sardinia-01", 6005,
    "Thousands of Bronze Age stone towers called nuraghi are scattered across this Italian region. The best-known example, at Barumini, is a UNESCO World Heritage Site. Students can choose between two historic universities, one in Cagliari and the other in Sassari.",
    READ_AND_LOCATE_TOPIC),

  // Korzika, Francija
  place("read-corsica-01", 6006,
    "Napoleon Bonaparte was born in this mountainous French region in 1769. Its only university is in Corte, the former capital of a short-lived independent republic. Experienced hikers come to walk the GR20, one of the most demanding long-distance trails in Europe.",
    READ_AND_LOCATE_TOPIC),

  // Kreta, Grčija
  place("read-crete-01", 6007,
    "The Minoan civilisation flourished in this Greek region during the Bronze Age, and the ruins of its great palace can be visited at Knossos. The regional university has campuses in Rethymno and Heraklion. In the south-west, hikers can walk through the Samaria Gorge down to the Libyan Sea.",
    READ_AND_LOCATE_TOPIC),

    // BUILD A SENTENCE – evropske države
  sentence("sentence-countries-01",
    "Although Switzerland is not a member of the European Union, it maintains close economic relations with its neighbours.",
    "Čeprav Švica ni članica Evropske unije, ohranja tesne gospodarske odnose s svojimi sosedami."),


  sentence("sentence-countries-02",
    "Despite its relatively small size, Slovenia offers a wide variety of natural landscapes.",
    "Kljub svoji razmeroma majhni velikosti Slovenija ponuja veliko raznolikost naravnih pokrajin.",
    [
      "Slovenia offers a wide variety of natural landscapes despite its relatively small size."
    ]),

  sentence("sentence-countries-03",
    "If you enjoy Mediterranean cuisine, Greece might be an ideal destination.",
    "Če uživaš v sredozemski kulinariki, je Grčija morda idealna destinacija.",
    [
      "Greece might be an ideal destination if you enjoy Mediterranean cuisine."
    ]),

  sentence("sentence-countries-04",
    "Because of its geographical location, Iceland has a distinctive natural environment.",
    "Zaradi svoje geografske lege ima Islandija posebno naravno okolje.",
    [
      "Iceland has a distinctive natural environment because of its geographical location."
    ]),

  sentence("sentence-countries-05",
    "While exploring Portugal, visitors can discover both coastal towns and historic villages.",
    "Med raziskovanjem Portugalske lahko obiskovalci odkrivajo obalna mesta in zgodovinske vasi.",
    [
      "Visitors can discover both coastal towns and historic villages while exploring Portugal."
    ]),

  sentence("sentence-countries-06",
    "Although Norway has a relatively cold climate, its landscapes attract many international visitors.",
    "Čeprav ima Norveška razmeroma hladno podnebje, njene pokrajine privabljajo številne mednarodne obiskovalce.",
    [
      "Its landscapes attract many international visitors although Norway has a relatively cold climate."
    ]),

    // BUILD A SENTENCE – evropska mesta

  sentence("sentence-cities-01",
    "While visiting Vienna, travellers can explore museums and attend classical music concerts.",
    "Med obiskom Dunaja lahko popotniki raziskujejo muzeje in obiskujejo koncerte klasične glasbe.",
    [
      "Travellers can explore museums and attend classical music concerts while visiting Vienna."
    ]),

  sentence("sentence-cities-02",
    "Because of its remarkable architecture, Barcelona attracts visitors from around the world.",
    "Barcelona zaradi svoje izjemne arhitekture privablja obiskovalce z vsega sveta.",
    [
      "Barcelona attracts visitors from around the world because of its remarkable architecture."
    ]),

  sentence("sentence-cities-03",
    "If you are interested in ancient history, you should consider visiting Rome.",
    "Če te zanima antična zgodovina, bi moral razmisliti o obisku Rima.",
    [
      "You should consider visiting Rome if you are interested in ancient history."
    ]),

  sentence("sentence-cities-04",
    "Instead of travelling by car, visitors to Amsterdam can explore the city by bicycle.",
    "Namesto potovanja z avtomobilom lahko obiskovalci Amsterdama mesto raziskujejo s kolesom.",
    [
      "Visitors to Amsterdam can explore the city by bicycle instead of travelling by car."
    ]),

  sentence("sentence-cities-05",
    "Having arrived in Prague, the students decided to explore the historic city centre.",
    "Po prihodu v Prago so se študenti odločili raziskati zgodovinsko mestno središče.",
    [
      "The students decided to explore the historic city centre having arrived in Prague."
    ]),

  sentence("sentence-cities-06",
    "In Sarajevo, visitors can experience the influence of several different cultures.",
    "V Sarajevu lahko obiskovalci izkusijo vpliv več različnih kultur.",
    [
      "Visitors can experience the influence of several different cultures in Sarajevo."
    ]),

    // BUILD A SENTENCE – študij v tujini

  sentence("sentence-study-01",
    "Before applying for an exchange programme, students should carefully review the admission requirements.",
    "Pred prijavo na program izmenjave morajo študenti natančno pregledati vpisne pogoje.",
    [
      "Students should carefully review the admission requirements before applying for an exchange programme."
    ]),

  sentence("sentence-study-02",
    "Although the lectures were challenging, I managed to complete all my assignments.",
    "Čeprav so bila predavanja zahtevna, mi je uspelo opraviti vse študijske obveznosti.",
    [
      "I managed to complete all my assignments although the lectures were challenging."
    ]),

  sentence("sentence-study-03",
    "If I had known about the scholarship, I would have applied earlier.",
    "Če bi vedela za štipendijo, bi se prijavila prej.",
    [
      "I would have applied earlier if I had known about the scholarship."
    ]),

  sentence("sentence-study-04",
    "By participating in international projects, students can improve their communication skills.",
    "S sodelovanjem pri mednarodnih projektih lahko študenti izboljšajo svoje komunikacijske sposobnosti.",
    [
      "Students can improve their communication skills by participating in international projects."
    ]),

  sentence("sentence-study-05",
    "Unless the application is submitted on time, it will not be considered.",
    "Če prijava ni oddana pravočasno, ne bo obravnavana.",
    [
      "It will not be considered unless the application is submitted on time."
    ]),

  sentence("sentence-study-06",
    "During my semester abroad, I became more confident when communicating in English.",
    "Med semestrom v tujini sem postala samozavestnejša pri sporazumevanju v angleščini.",
    [
      "I became more confident when communicating in English during my semester abroad."
    ]),

    // BUILD A SENTENCE – nastanitev

  sentence("sentence-accommodation-01",
    "Before signing the rental agreement, you should check whether electricity is included.",
    "Pred podpisom najemne pogodbe moraš preveriti, ali je elektrika vključena v ceno.",
    [
      "You should check whether electricity is included before signing the rental agreement."
    ]),

  sentence("sentence-accommodation-02",
    "Although accommodation was expensive, I decided to stay near the university.",
    "Čeprav je bila nastanitev draga, sem se odločila ostati v bližini univerze.",
    [
      "I decided to stay near the university although accommodation was expensive."
    ]),

  sentence("sentence-accommodation-03",
    "If the landlord agrees, we could extend our rental contract until September.",
    "Če se najemodajalec strinja, bi lahko najemno pogodbo podaljšali do septembra.",
    [
      "We could extend our rental contract until September if the landlord agrees."
    ]),

  sentence("sentence-accommodation-04",
    "To reduce living expenses, many international students choose to share an apartment.",
    "Da bi zmanjšali življenjske stroške, se številni mednarodni študenti odločijo za skupno bivanje v stanovanju.",
    [
      "Many international students choose to share an apartment to reduce living expenses."
    ]),

  sentence("sentence-accommodation-05",
    "Unless otherwise stated, the deposit will be returned at the end of the tenancy.",
    "Če ni določeno drugače, bo varščina vrnjena ob koncu najemnega razmerja.",
    [
      "The deposit will be returned at the end of the tenancy unless otherwise stated."
    ]),

  sentence("sentence-accommodation-06",
    "After comparing several accommodation options, we chose an apartment within walking distance of campus.",
    "Po primerjavi več možnosti nastanitve smo izbrali stanovanje, ki je od kampusa oddaljeno le kratek sprehod.",
    [
      "We chose an apartment within walking distance of campus after comparing several accommodation options."
    ]),

    // BUILD A SENTENCE – promet in potovanja

  sentence("sentence-transport-01",
    "Because the train had been delayed, we missed our connecting bus.",
    "Ker je imel vlak zamudo, smo zamudili avtobusno povezavo.",
    [
      "We missed our connecting bus because the train had been delayed."
    ]),

  sentence("sentence-transport-02",
    "Before travelling abroad, passengers should check the validity of their travel documents.",
    "Pred potovanjem v tujino morajo potniki preveriti veljavnost svojih potovalnih dokumentov.",
    [
      "Passengers should check the validity of their travel documents before travelling abroad."
    ]),

  sentence("sentence-transport-03",
    "If public transport were more reliable, fewer people would depend on private cars.",
    "Če bi bil javni prevoz zanesljivejši, bi bilo manj ljudi odvisnih od osebnih avtomobilov.",
    [
      "Fewer people would depend on private cars if public transport were more reliable."
    ]),

  sentence("sentence-transport-04",
    "Due to adverse weather conditions, several international flights were cancelled.",
    "Zaradi neugodnih vremenskih razmer je bilo odpovedanih več mednarodnih letov.",
    [
      "Several international flights were cancelled due to adverse weather conditions."
    ]),

  sentence("sentence-transport-05",
    "To avoid unnecessary delays, travellers should purchase their tickets in advance.",
    "Da bi se izognili nepotrebnim zamudam, morajo potniki vozovnice kupiti vnaprej.",
    [
      "Travellers should purchase their tickets in advance to avoid unnecessary delays."
    ]),

  sentence("sentence-transport-06",
    "Whenever possible, students should consider travelling by train rather than by plane.",
    "Kadar je mogoče, bi morali študenti razmisliti o potovanju z vlakom namesto z letalom.",
    [
      "Students should consider travelling by train rather than by plane whenever possible."
    ]),
];

