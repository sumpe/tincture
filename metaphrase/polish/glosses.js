// Metaphrase, Polish: base forms for the gloss mode (Podpowiedzi), where a word in the English shows
// its Polish base form: a verb's infinitive, in the aspect the answer uses (bought → kupić, buy →
// kupować); a noun in the nominative singular, or in the plural when that's the only way it's used
// (drzwi, okulary, wakacje); an adjective in the masculine singular; an adverb. An idiom is glossed as
// a whole (a lot of → dużo), never word by word. The case, the person and the gender are left to the
// player.
//
// A word that's a verb after a subject (I work) and a noun elsewhere (at work) is { verb, noun }.
// Each gloss is one the sentence's accepted answers use; the tests check that.

const GLOSSES = {
  // Verbs, present (imperfective)
  answer: "odpowiadać", ask: "pytać", buy: "kupować", call: "dzwonić", clean: "sprzątać", close: "zamykać",
  cook: "gotować", count: "liczyć", dance: "tańczyć", dream: "marzyć", drink: "pić", drinks: "pić",
  drive: "jeździć", eat: "jeść", feeds: "karmić", forget: "zapominać", go: "chodzić", goes: "chodzić",
  have: "mieć", help: { verb: "pomagać", noun: "pomoc" }, know: "znać", learning: "uczyć się", like: "lubić",
  listen: "słuchać", live: "mieszkać", lives: "mieszkać", make: "robić", meet: "spotykać się", need: "potrzebować",
  open: "otwierać", organise: "organizować", paint: "malować", parks: "parkować", pays: "płacić", play: "grać",
  plays: "grać", practise: "ćwiczyć", prepare: "przygotowywać", read: "czytać", reads: "czytać",
  remember: "pamiętać", rent: "wynajmować", sells: "sprzedawać", sing: "śpiewać", speak: "mówić",
  spend: "spędzać", study: "uczyć się", swim: "pływać", take: "robić", talk: "rozmawiać", teaches: "uczyć",
  thank: "dziękować", thinking: "myśleć", tidies: "sprzątać", translate: "tłumaczyć", travel: "podróżować",
  understand: "rozumieć", use: "używać", visit: "odwiedzać", wait: "czekać", waits: "czekać", waiting: "czekać",
  wash: "zmywać", wears: "nosić", work: { verb: "pracować", noun: "praca" }, works: "pracować", write: "pisać",

  // Verbs, past (mostly perfective)
  answered: "odpowiedzieć", ate: "zjeść", booked: "zarezerwować", bought: "kupić", broke: "stłuc",
  called: "zadzwonić", cleaned: "posprzątać", closed: "zamknąć", cooked: "ugotować", counted: "policzyć",
  danced: "tańczyć", drank: "wypić", drove: "pojechać", finished: "skończyć", forgot: "zapomnieć",
  found: "znaleźć", gave: "dać", got: "dostać", had: "mieć", helped: "pomóc", invited: "zaprosić",
  learned: "nauczyć się", lent: "pożyczyć", listened: "słuchać", lived: "mieszkać", lost: "zgubić",
  met: "spotkać", moved: "przeprowadzić się", opened: "otworzyć", ordered: "zamówić", organised: "zorganizować",
  packed: "spakować", paid: "zapłacić", painted: "pomalować", parked: "zaparkować", planned: "zaplanować",
  played: "grać", repaired: "naprawić", sang: "zaśpiewać", see: "widzieć", sent: "wysłać", sold: "sprzedać",
  spent: "spędzić", spoke: "rozmawiać", started: "zacząć", studied: "studiować", talked: "rozmawiać",
  taught: "nauczyć", thanked: "podziękować", tidied: "posprzątać", told: "powiedzieć", took: "zrobić",
  translated: "przetłumaczyć", travelled: "podróżować", visited: "odwiedzić", waited: "czekać", was: "być",
  were: "być", washed: "umyć", watched: "obejrzeć", went: "pójść", worked: "pracować", wrote: "napisać",

  // Nouns
  actor: "aktor", airport: "lotnisko", apples: "jabłko", bakery: "piekarnia", band: "zespół", bank: "bank",
  bed: "łóżko", bicycle: "rower", bill: "rachunek", birthday: "urodziny", book: "książka", books: "książka",
  boss: "szef", bread: "chleb", breakfast: "śniadanie", brother: "brat", bus: "autobus", café: "kawiarnia",
  car: "samochód", card: "karta", cards: "karty", cat: "kot", cats: "kot", centre: "centrum", chairs: "krzesło",
  chess: "szachy", children: "dziecko", choir: "chór", church: "kościół", cinema: "kino", city: "miasto",
  clients: "klient", coffee: "kawa", colleagues: "kolega", computer: "komputer", concert: "koncert",
  country: "wieś", dinner: "kolacja", director: "dyrektor", dishes: "naczynie", doctor: "lekarz", dog: "pies",
  dogs: "pies", door: "drzwi", dress: "sukienka", email: "e-mail", emails: "e-mail", exam: "egzamin",
  family: "rodzina", father: "ojciec", film: "film", films: "film", flat: "mieszkanie", floor: "piętro",
  flowers: "kwiat", football: "piłka nożna", forest: "las", friend: "przyjaciel", friends: "przyjaciel",
  garage: "garaż", girl: "dziewczyna", glass: "szklanka", glasses: "okulary", grandfather: "dziadek",
  grandmother: "babcia", grandparents: "dziadkowie", guitar: "gitara", holiday: "wakacje", holidays: "wakacje",
  home: "dom", homework: "praca domowa", hospital: "szpital", hotel: "hotel", hour: "godzina", house: "dom",
  keys: "klucz", kitchen: "kuchnia", lake: "jezioro", lemon: "cytryna", lesson: "lekcja", letter: "list",
  letters: "list", lunch: "obiad", market: "targ", match: "mecz", meat: "mięso", medicine: "medycyna",
  meeting: "spotkanie", message: "wiadomość", midnight: "północ", milk: "mleko", money: "pieniądze",
  mother: "mama", mountains: "góry", move: "przeprowadzka", music: "muzyka", neighbours: "sąsiad",
  newspaper: "gazeta", nurse: "pielęgniarka", parents: "rodzice", park: "park", party: "impreza",
  people: "osoba", phone: "telefon", photos: "zdjęcie", piano: "pianino", pictures: "obraz", pizza: "pizza",
  postcard: "pocztówka", present: "prezent", question: "pytanie", questions: "pytanie", radio: "radio",
  restaurant: "restauracja", results: "wynik", room: "pokój", salad: "sałatka", sandwich: "kanapka",
  school: "szkoła", sea: "morze", seaside: "morze", shop: "sklep", sister: "siostra", son: "syn",
  song: "piosenka", soup: "zupa", station: "stacja", students: "student", sugar: "cukier", suitcase: "walizka",
  table: "stolik", tea: "herbata", teacher: "nauczyciel", television: "telewizja", text: "tekst",
  ticket: "bilet", tickets: "bilet", time: "czas", train: "pociąg", trip: "podróż", truth: "prawda",
  umbrella: "parasol", university: "uniwersytet", waiter: "kelner", wedding: "wesele", weekend: "weekend",
  window: "okno", windows: "okno", wine: "wino", year: "rok", years: "rok",

  // Days and months
  friday: "piątek", fridays: "piątek", saturday: "sobota", saturdays: "sobota", sunday: "niedziela",
  sundays: "niedziela", mondays: "poniedziałek", may: "maj", march: "marzec", july: "lipiec",

  // Places and languages
  gdańsk: "Gdańsk", germany: "Niemcy", italy: "Włochy", kraków: "Kraków", london: "Londyn", poland: "Polska",
  poznań: "Poznań", warsaw: "Warszawa", wrocław: "Wrocław", zakopane: "Zakopane",
  english: "angielski", french: "francuski", polish: "polski",

  // Adjectives, in the masculine singular
  all: "wszystek", big: "duży", every: "każdy", famous: "słynny", first: "pierwszy", great: "świetny",
  interesting: "ciekawy", long: "długi", new: "nowy", old: "stary", small: "mały", third: "trzeci",
  tired: "zmęczony", whole: "cały",

  // Adverbs, pronouns and the like
  always: "zawsze", anything: "nic", as: "jako", fast: "szybko", late: "późno", near: "blisko", often: "często",
  today: "dziś", very: "bardzo", well: "dobrze", yesterday: "wczoraj",
};

// Several English words glossed as one, idioms above all; the longest match wins
const GLOSS_PHRASES = {
  "a lot of": "dużo", "a lot": "dużo", "too much": "za dużo",
  "every day": "codziennie", "every morning": "codziennie rano", "every evening": "codziennie wieczorem",
  "in the morning": "rano", "in the evening": "wieczorem", "this morning": "dziś rano", "in winter": "zimą",
  "all day": "cały dzień", "all evening": "cały wieczór", "all night": "cała noc",
  "last year": "w zeszłym roku", "for a long time": "długo",
  "far from": "daleko od", "next to": "obok", "in front of": "przed", "in the middle of": "w środku",
  "on foot": "pieszo",
  "speak polish": "mówić po polsku", "spoke polish": "mówić po polsku", "speak german": "mówić po niemiecku",
  "go shopping": "chodzić na zakupy", "had lunch": "zjeść obiad", "have breakfast": "jeść śniadanie",
  "look at": "oglądać", "looks for": "szukać", "looked for": "szukać",
  "comes back": "wracać", "came back": "wrócić", "got lost": "zgubić się", "fell in love": "zakochać się",
  "were late": "spóźnić się", "is afraid of": "bać się",
};

// Where a word means something else in one sentence
const GLOSS_OVERRIDES = {
  "I go to work by bus.": { go: "jeździć" },
  "We go to the mountains in winter.": { go: "jeździć" },
  "You (informal) wash the dishes after dinner.": { wash: "zmywać" },
  "You (informal) didn’t answer my message.": { answer: "odpowiedzieć" },
  "They didn’t buy anything.": { buy: "kupić" },
  "We didn’t understand the teacher.": { understand: "zrozumieć" },
  "I read an interesting book about Kraków.": { read: "przeczytać" },
  "You (informal) lost the match.": { lost: "przegrać" },
  "You (informal) met a famous actor.": { met: "poznać" },
  "You (informal) visited Kraków in winter.": { visited: "zwiedzić" },
  "You (informal) answered the phone in the middle of the meeting.": { answered: "odebrać" },
  "She drank a glass of wine.": { glass: "kieliszek" },
  "They speak German and French.": { french: "po francusku" },
  "We are students.": { are: "być" },
  "My brother is a doctor.": { is: "być" },
  "You (informal) are tired after work.": { are: "być" },
};

// Left alone: articles, pronouns, possessives, numbers, simple prepositions, and the parts of a
// tense English needs and Polish doesn't (am, are, is, didn't)
const NOT_GLOSSED = new Set(("a about after am an and any are around at by didn’t doesn’t don’t during eight five " +
  "for four from he her his i in informal into is my o’clock of on our seven she six ten the their they this " +
  "to two under until us we with without you your").split(" "));
