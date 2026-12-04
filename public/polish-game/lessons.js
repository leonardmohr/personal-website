/* Lesson content for Słowostwory: Polska Przygoda.

   HOW TO ADD A LESSON
   -------------------
   After each tutoring session, append a new object to the LESSONS array below.
   Every field is optional — include only what the lesson covered.

   {
     id:        short id, e.g. "l2"
     date:      YYYY-MM-DD of the class (for your own reference)
     title:     short lesson title (optional)
     phrases:   [[english prompt, [polish answer, ...alt answers]], ...]
                → goes into the "zwroty" deck (phrases)
     sentences: [[english prompt, [polish answer, ...alt answers]], ...]
                → goes into the "zdania" deck (sentences)
     objColors: [[polish noun, polish color, english gloss with article], ...]
                → goes into the "kolory" deck (what color is X?)
   }

   Polish diacritics ą ć ę ł ń ó ś ź ż are fine — the file is UTF-8.
   The first string in each answer array is the canonical / displayed answer;
   extra strings are accepted as correct.
*/
window.LESSONS = [
  {
    id: "l1",
    date: "2026-11-24",
    title: "Greetings, days, colors, numbers",
    phrases: [
      ['Good morning / Hello', ['Dzień dobry']],
      ['Good evening', ['Dobry wieczór']],
      ['Goodbye', ['Do widzenia']],
      ['Good night', ['Dobranoc']],
      ['Please', ['Proszę']],
      ['Thank you', ['Dziękuję']],
      ['Thank you very much', ['Dziękuję bardzo','Bardzo dziękuję']],
      ['Sorry / Excuse me', ['Przepraszam']],
      ["You're welcome", ['Nie ma za co','Proszę','Proszę bardzo']],
      ['Yes', ['Tak']],
      ['No', ['Nie']],
      ["I don't understand", ['Nie rozumiem']],
      ['Could you repeat, please?', ['Proszę powtórzyć','Czy możesz powtórzyć','Możesz powtórzyć','Czy może pan powtórzyć','Czy może pani powtórzyć']],
      ['I speak a little Polish', ['Mówię trochę po polsku']],
      ['Do you speak English?', ['Czy mówisz po angielsku','Mówisz po angielsku','Czy mówi pan po angielsku','Czy mówi pani po angielsku']],
      ['Where is the bathroom?', ['Gdzie jest łazienka','Gdzie jest toaleta']],
      ['How much is it?', ['Ile to kosztuje']],
      ['I would like...', ['Chciałbym','Chciałabym']],
      ['Enjoy your meal!', ['Smacznego']],
      ['Cheers!', ['Na zdrowie']],
      ['Again / Once more', ['Jeszcze raz']],
      ['See you!', ['Do zobaczenia']],
      ['Everything', ['Wszystko']],
      ['Tomorrow', ['Jutro']],
      ['Today', ['Dziś','Dzisiaj']],
      ['What does it mean?', ['Co to znaczy']],
      ['How would you say it in Polish?', ['Jak to powiesz po polsku','Jak to powiedzieć po polsku','Jak to jest po polsku']],
      ['Read, please!', ['Przeczytaj, proszę','Proszę, przeczytaj']],
      ['Homework', ['Praca domowa']],
      ["I don't have", ['Nie mam']],
      ["What's your phone number?", ['Jaki jest twój numer telefonu','Jaki masz numer telefonu']],
      ['Happy birthday! (the song)', ['Sto lat']],
    ],
    objColors: [
      ['banan','żółty','a banana'],
      ['pomidor','czerwony','a tomato'],
      ['śnieg','biały','snow'],
      ['ogórek','zielony','a cucumber'],
      ['słoń','szary','an elephant'],
      ['węgiel','czarny','coal'],
      ['kasztan','brązowy','a chestnut'],
      ['ocean','niebieski','the ocean'],
    ],
    sentences: [
      ['On Monday I cook.', ['W poniedziałek gotuję','Gotuję w poniedziałek']],
      ['On Tuesday I work.', ['We wtorek pracuję','Pracuję we wtorek']],
      ['On Wednesday I sleep.', ['W środę śpię','Śpię w środę']],
      ['On Thursday I clean.', ['W czwartek sprzątam','Sprzątam w czwartek']],
      ['On Friday I go for a walk.', ['W piątek spaceruję','Spaceruję w piątek','W piątek chodzę na spacer','W piątek idę na spacer']],
      ['On Saturday I ride a bike.', ['W sobotę jeżdżę na rowerze','Jeżdżę na rowerze w sobotę']],
      ['On Sunday I rest.', ['W niedzielę odpoczywam','Odpoczywam w niedzielę']],
      ["On Monday I'm going to work.", ['W poniedziałek idę do pracy','Idę do pracy w poniedziałek']],
      ["On Tuesday I'm going to the gym.", ['We wtorek idę na siłownię','Idę na siłownię we wtorek']],
      ["On Saturday I'm going to the shop.", ['W sobotę idę do sklepu','Idę do sklepu w sobotę']],
      ["On Friday I'm going home.", ['W piątek idę do domu','Idę do domu w piątek']],
      ['My favorite color is blue.', ['Mój ulubiony kolor to niebieski']],
      ['Snow is white.', ['Śnieg jest biały']],
      ['The tomato is red.', ['Pomidor jest czerwony']],
      ['The elephant is grey.', ['Słoń jest szary']],
      ['The cucumber is green.', ['Ogórek jest zielony']],
      ['The banana is yellow.', ['Banan jest żółty']],
      ['My phone is black.', ['Mój telefon jest czarny']],
      ['Today is Friday.', ['Dziś jest piątek','Dzisiaj jest piątek']],
      ['The weekend is Saturday and Sunday.', ['Weekend to sobota i niedziela']],
    ],
  },

  // Add future lessons here, e.g.:
  // {
  //   id: "l2",
  //   date: "2026-12-01",
  //   title: "Family & food",
  //   phrases: [
  //     ['I am hungry', ['Jestem głodny','Jestem głodna']],
  //   ],
  //   sentences: [],
  //   objColors: [],
  // },
];
