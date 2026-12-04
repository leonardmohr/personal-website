/* Lessons for "Polski z lekcji".
   Add a new lesson by appending an object to LESSONS with the same shape:
   id        short ASCII id used in links: "l2", "l3"…  (no hyphens)
   n, date   lesson number and date of the class
   title, en lesson title in Polish and English
   groups    [{pl, en, items: [[polish, english, soundsLike, note, [[example, exampleEnglish], …]], …]}]
   alphabet  optional {letters: [[letter, sound, [[word, meaning]]]], pairs: [...same...], tips: [[key, text]]}
   dialogues [{t, en, fromClass, names: [A, B], you: 0|1, lines: [[speaker 0|1, polish, english, newWord?], …]}]
   intro     optional text shown at the top of the Review step
   story     {t, en, paras: [[[polish, english], …], …], words: [[polish, english]], check: [[statement, true|false, why]]}
   {name} in any Polish or English text is replaced by the learner's name. */
window.LESSONS=[
{
"id":"l1","n":1,"date":"24.11.2026","title":"Poznajemy się","en":"Getting to know each other",
"groups":[
{"pl":"Powitania","en":"Greetings & basics","items":[
 ["Cześć","Hi / Bye (casual)","cheshch","Hello and goodbye in one word, for friends and people your own age.",[["Cześć! Jak się masz?","Hi! How are you?"],["Cześć, do jutra!","Bye, see you tomorrow!"]]],
 ["Dzień dobry","Good morning / Hello (polite)","jyen DOH-brih","Your notes have “dobry dzień”, but the greeting is always dzień dobry. Use it all day until evening, in shops and with people you don’t know well.",[["Dzień dobry! Poproszę kawę.","Good morning! A coffee, please."],["Dzień dobry! Jak masz na imię?","Hello! What’s your name?"]]],
 ["Dobranoc","Good night","doh-BRAH-nots","For bedtime, or when you leave late at night.",[["Dobranoc! Do jutra.","Good night! See you tomorrow."],["Jestem zmęczony. Dobranoc!","I’m tired. Good night!"]]],
 ["Dziękuję","Thank you","jyen-KOO-yeh","The ę at the end is barely nasal; it sounds close to a plain e.",[["Dobrze, dziękuję. A ty?","Fine, thanks. And you?"],["Dziękuję za lekcję!","Thanks for the lesson!"]]],
 ["Proszę","Please / Here you go / You’re welcome","PROH-sheh","One word, three jobs. It is the natural reply to dziękuję.",[["Wodę, proszę.","Water, please."],["– Dziękuję! – Proszę!","– Thanks! – You’re welcome!"]]],
 ["Przepraszam","Sorry / Excuse me","psheh-PRAH-shahm","For apologizing and for getting someone’s attention. prz sounds like psh.",[["Przepraszam, nie rozumiem.","Sorry, I don’t understand."],["Przepraszam, co to znaczy?","Excuse me, what does that mean?"]]],
 ["Tak","Yes","tahk","",[["Tak, dziękuję.","Yes, thank you."],["– Uczysz się polskiego? – Tak!","– Are you learning Polish? – Yes!"]]],
 ["Nie","No / not","nyeh","It also makes verbs negative: nie wiem, nie rozumiem, nie mam.",[["Nie, dziękuję.","No, thank you."],["Nie mam czasu.","I don’t have time."]]],
 ["Jak się masz?","How are you? (casual)","yahk shyeh mahsh","Literally “how do you have yourself?”",[["Cześć! Jak się masz?","Hi! How are you?"],["– Jak się masz? – Super!","– How are you? – Great!"]]],
 ["Dobrze","Good / well / OK","DOB-zheh","rz sounds like ż, the s in “measure”. It also means “OK, sure”.",[["Dobrze, dziękuję.","Fine, thank you."],["– Idziemy? – Dobrze!","– Shall we go? – OK!"]]],
 ["Też","Too / also","tesh","A final ż sounds like sh.",[["Też dobrze!","Good too!"],["Mnie też miło!","Nice to meet you too!"]]],
 ["A ty?","And you?","ah tih","Bounces any question back. Here a means “and what about…”.",[["Mam na imię {name}. A ty?","My name is {name}. And you?"],["Dobrze, dziękuję. A ty?","Fine, thanks. And you?"]]],
 ["i","and","ee","Joins two things together.",[["Kurczak i makaron.","Chicken and pasta."],["Interesuję się matematyką i squashem.","I’m into math and squash."]]],
 ["Super!","Great!","SOO-per","",[["– Uczę się polskiego! – Super!","– I’m learning Polish! – Great!"],["Super lekcja!","Great lesson!"]]]
]},
{"pl":"Poznajemy się","en":"Meeting people","items":[
 ["Poznajemy się","We’re getting to know each other","poz-nah-YEH-mih shyeh","The title of your first dialogue. Your notes say “let’s meet”; literally it means “we are getting to know each other”.",[["Poznajemy się na lekcji.","We’re getting to know each other in class."]]],
 ["Miło mi cię poznać","Nice to meet you","MEE-woh mee chyeh POZ-nahch","Literally “it’s nice for me to get to know you”. cię is the casual “you”.",[["Miło mi cię poznać, jestem {name}.","Nice to meet you, I’m {name}."],["– Mam na imię Ola. – Miło mi cię poznać!","– My name is Ola. – Nice to meet you!"]]],
 ["Mnie też miło","Nice to meet you too","mnyeh tesh MEE-woh","The reply to miło mi cię poznać.",[["– Miło mi cię poznać! – Mnie też miło!","– Nice to meet you! – Nice to meet you too!"]]],
 ["Mam na imię…","My name is…","mahm nah EE-myeh","Literally “I have for a name”. Shorter and casual: Jestem {name}.",[["Mam na imię {name}.","My name is {name}."],["Dzień dobry, mam na imię {name}. Jestem z Meksyku.","Hello, my name is {name}. I’m from Mexico."]]],
 ["Jak masz na imię?","What’s your name? (casual)","yahk mahsh nah EE-myeh","",[["Cześć! Jak masz na imię?","Hi! What’s your name?"],["Mam na imię {name}. A ty? Jak masz na imię?","My name is {name}. And you? What’s your name?"]]],
 ["Jestem z Meksyku","I’m from Mexico","YES-tem z mek-SIH-koo","After z (from), a country changes its ending: Meksyk → z Meksyku, Polska → z Polski.",[["– Skąd jesteś? – Jestem z Meksyku.","– Where are you from? – I’m from Mexico."],["Mieszkam w Meksyku.","I live in Mexico."]]],
 ["Interesuję się…","I’m interested in… / I’m into…","een-teh-reh-SOO-yeh shyeh","Your notes have “interesuje się”, which means “he or she is into”. For “I” it ends in -ę. The thing you are into changes its ending: matematyka → matematyką.",[["Interesuję się matematyką.","I’m into math."],["Interesuję się sportem i muzyką.","I’m into sports and music."]]],
 ["Co robisz?","What are you doing? / What are you up to?","tsoh ROH-beesh","",[["Cześć! Co robisz?","Hi! What are you up to?"],["– Co robisz? – Uczę się polskiego!","– What are you doing? – I’m learning Polish!"]]],
 ["Uczę się polskiego","I’m learning Polish","OO-cheh shyeh pol-SKYEH-goh","",[["Uczę się polskiego. To trudne, ale super!","I’m learning Polish. It’s hard, but great!"],["Uczę się polskiego i matematyki.","I’m learning Polish and math."]]]
]},
{"pl":"Na lekcji","en":"Class survival","items":[
 ["Nie rozumiem","I don’t understand","nyeh roh-ZOO-myem","",[["Przepraszam, nie rozumiem.","Sorry, I don’t understand."],["Nie rozumiem. Proszę powtórzyć.","I don’t understand. Please repeat."]]],
 ["Nie wiem","I don’t know","nyeh vyem","For facts. For a word, a person or a place, use nie znam.",[["– Co to znaczy? – Nie wiem!","– What does it mean? – I don’t know!"],["Nie wiem, jak to się mówi po polsku.","I don’t know how to say it in Polish."]]],
 ["Proszę powtórzyć","Please repeat","PROH-sheh pof-TOO-zhihch","",[["Przepraszam, proszę powtórzyć.","Sorry, please say that again."],["Proszę powtórzyć, wolniej.","Please repeat, more slowly."]]],
 ["Wolniej, proszę","Slower, please","VOL-nyey PROH-sheh","",[["Wolniej, proszę! Nie rozumiem.","Slower, please! I don’t understand."],["Proszę mówić wolniej.","Please speak more slowly."]]],
 ["Jak to się mówi po polsku?","How do you say this in Polish?","yahk toh shyeh MOO-vee poh POL-skoo","Your notes have “jak to powiesz po polsku?” (“how would you say it?”), which also works. This is the version you will hear most.",[["Jak się mówi „gracias” po polsku?","How do you say “gracias” in Polish?"],["– Jak to się mówi po polsku? – Klucz.","– How do you say this in Polish? – Klucz (key)."]]],
 ["Co to znaczy?","What does it mean?","tsoh toh ZNAH-chih","",[["Co to znaczy „żabka”?","What does “żabka” mean?"],["Przepraszam, co to znaczy?","Sorry, what does that mean?"]]],
 ["Nie znam tego słowa","I don’t know this word","nyeh znahm TEH-goh SWOH-vah","Your notes have “nie znam słowa”; adding tego (this) makes it sound natural. znać = know a word, person or place; wiedzieć (wiem) = know a fact.",[["Przepraszam, nie znam tego słowa.","Sorry, I don’t know this word."],["Nie znam tego słowa. Co to znaczy?","I don’t know this word. What does it mean?"]]],
 ["Powiedz","Say / Tell (casual command)","POH-vyets","A final dz sounds like ts. Powiedz mi = tell me.",[["Powiedz to jeszcze raz.","Say it one more time."],["Powiedz mi, co to znaczy.","Tell me what it means."]]],
 ["Nie wiem, jakie słowo dać","I don’t know what word to use","nyeh vyem YAH-kyeh SWOH-voh dahch","Casual: dać (to give) here means “to put” or “to use”. The textbook version is Nie wiem, jakiego słowa użyć.",[["Nie wiem, jakie słowo dać. Powiedz mi!","I don’t know what word to use. Tell me!"]]],
 ["Czytać","To read","CHIH-tahch","czytam = I read, czytasz = you read.",[["Lubię czytać.","I like to read."],["Czytam po polsku.","I’m reading in Polish."]]],
 ["Przeczytaj","Read (it)! (command)","psheh-CHIH-tie","Your tutor uses it as an instruction. To ask “can you read it?”, say Możesz to przeczytać?",[["Przeczytaj dialog, proszę.","Read the dialogue, please."],["Możesz to przeczytać?","Can you read it?"]]]
]},
{"pl":"Ja i mój dzień","en":"Me & my day","items":[
 ["Mam","I have","mahm","Rhymes with British “mum”.",[["Mam pytanie.","I have a question."],["Mam lekcję polskiego.","I have a Polish lesson."]]],
 ["Jestem","I am","YES-tem","From być (to be): jestem, jesteś (you are), jest (is). A noun after it changes its ending: nauczyciel → Jestem nauczycielem.",[["Jestem z Meksyku.","I’m from Mexico."],["Jestem nauczycielem.","I’m a teacher."]]],
 ["Jest","Is","yest","To jest… = This is…",[["To jest moja woda.","This is my water."],["Gdzie jest mój klucz?","Where’s my key?"]]],
 ["Być","To be","bihch","The dictionary form of jestem and jest.",[["Być albo nie być.","To be or not to be."],["Chcę być w górach.","I want to be in the mountains."]]],
 ["mój / moja / moje","My / mine","mooy · MOY-ah · MOY-eh","It matches the word after it: mój kolor, moja woda, moje jedzenie.",[["To moja woda.","That’s my water."],["Mój ulubiony kolor to zielony.","My favorite color is green."]]],
 ["twój / twoja / twoje","Your","tfooy · TFOY-ah · TFOY-eh","Same pattern as mój.",[["Jaki jest twój ulubiony kolor?","What’s your favorite color?"],["To twoje piwo?","Is that your beer?"]]],
 ["Ulubiony","Favorite","oo-loo-BYOH-nih","ulubiony, ulubiona, ulubione: it matches its word, like mój.",[["Mój ulubiony sport to squash.","My favorite sport is squash."],["Moje ulubione jedzenie to makaron.","My favorite food is pasta."]]],
 ["Jaki jest twój ulubiony kolor?","What’s your favorite color?","YAH-kee yest tfooy oo-loo-BYOH-nih KOH-lor","Answer: Mój ulubiony kolor to… zielony, niebieski, czerwony.",[["– Jaki jest twój ulubiony kolor? – Mój ulubiony kolor to zielony.","– What’s your favorite color? – My favorite color is green."],["Mój ulubiony kolor to niebieski. A twój?","My favorite color is blue. And yours?"]]],
 ["Jakie jest twoje ulubione jedzenie?","What’s your favorite food?","YAH-kyeh yest TFOY-eh oo-loo-BYOH-neh yeh-DZEH-nyeh","jedzenie is neuter, so the words around it end in -e: jakie, twoje, ulubione.",[["– Jakie jest twoje ulubione jedzenie? – Moje ulubione jedzenie to makaron.","– What’s your favorite food? – My favorite food is pasta."],["Moje ulubione jedzenie to pierogi. A twoje?","My favorite food is pierogi. And yours?"]]],
 ["Zielony","Green","zhyeh-LOH-nih","zi is the soft ź sound. With a feminine word it becomes zielona.",[["Mój ulubiony kolor to zielony.","My favorite color is green."],["Żaba jest zielona.","The frog is green."]]],
 ["Idę","I’m going (on foot)","EE-deh","By car, bus or bike Poles say jadę. “Idę na rower” is the casual way to say you are going for a ride.",[["Idę do sklepu.","I’m going to the store."],["Idę na rower.","I’m going for a bike ride."]]],
 ["Idę do sklepu","I’m going to the store","EE-deh doh SKLEH-poo","After do, a place changes its ending: sklep → do sklepu, szkoła → do szkoły, Żabka → do Żabki.",[["Idę do sklepu. Idziesz ze mną?","I’m going to the store. Coming with me?"],["Idę do Żabki.","I’m going to Żabka."]]],
 ["Ze mną","With me","zeh mnoh","ą at the end of a word sounds like o(w).",[["Idziesz ze mną?","Are you coming with me?"],["Chodź ze mną!","Come with me!"]]],
 ["Nie jadłem","I didn’t eat / I haven’t eaten","nyeh YAHD-wem","A man says nie jadłem; a woman says nie jadłam.",[["Nie jadłem śniadania.","I didn’t eat breakfast."],["Jestem głodny, nie jadłem cały dzień.","I’m hungry, I haven’t eaten all day."]]],
 ["Pracować","To work","prah-TSOH-vahch","",[["Muszę pracować.","I have to work."],["Dzisiaj nie muszę pracować!","I don’t have to work today!"]]],
 ["Pracuję","I work","prah-TSOO-yeh","",[["Pracuję rano.","I work in the morning."],["Pracuję w szkole.","I work at a school."]]],
 ["Wypłata","Paycheck / payday","vih-PWAH-tah","ł sounds like an English w.",[["Dzisiaj jest wypłata!","Today is payday!"],["Wypłata jest w środę.","Payday is on Wednesday."]]],
 ["Pieniądze","Money","pyeh-NYOHN-dzeh","Always plural.",[["Nie mam pieniędzy.","I don’t have any money."],["Pieniądze to nie wszystko.","Money isn’t everything."]]],
 ["Czas","Time","chahs","",[["Nie mam czasu.","I don’t have time."],["Mam czas w środę.","I have time on Wednesday."]]],
 ["Dzień","Day","jyen","The same word as in dzień dobry. In Miłego dnia! (have a nice day) it takes the form dnia.",[["Miłego dnia!","Have a nice day!"],["Cały dzień pracuję.","I work all day."]]],
 ["Tydzień","Week","TIH-jen","",[["Mam lekcję raz w tygodniu.","I have a lesson once a week."],["Do zobaczenia za tydzień!","See you in a week!"]]],
 ["Środa","Wednesday","SHROH-dah","On Wednesday = w środę.",[["W środę mam lekcję.","On Wednesday I have a lesson."],["Dzisiaj jest środa.","Today is Wednesday."]]],
 ["Ósma","Eight o’clock (literally “the eighth”)","OOS-mah","ó sounds exactly like u. At eight = o ósmej.",[["Jest ósma.","It’s eight o’clock."],["O ósmej mam lekcję.","At eight I have a class."]]],
 ["Trzecia piętnaście","3:15","TSHEH-chyah pyent-NAHSH-chyeh","Polish tells the time as “the third (hour)” plus the minutes. trz sounds like tsh.",[["Jest trzecia piętnaście.","It’s 3:15."],["Lekcja jest o trzeciej piętnaście.","The lesson is at 3:15."]]],
 ["Dzwoni mój telefon","My phone is ringing","DZVOH-nee mooy teh-LEH-fon","",[["Przepraszam, dzwoni mój telefon!","Sorry, my phone is ringing!"],["Twój telefon dzwoni.","Your phone is ringing."]]],
 ["Klucz","Key","klooch","",[["Gdzie jest mój klucz?","Where’s my key?"],["Mam klucz!","I’ve got the key!"]]],
 ["Rzadko","Rarely","ZHAHT-koh","",[["Rzadko jem czekoladę.","I rarely eat chocolate."],["Rzadko mam czas.","I rarely have time."]]],
 ["Łatwy","Easy","WAHT-vih","łatwy, łatwa, łatwe: it matches its word.",[["Polski nie jest łatwy!","Polish isn’t easy!"],["To łatwe!","That’s easy!"]]],
 ["Źle","Badly / wrong","zhleh","The opposite of dobrze. ź is a soft zh.",[["Dobrze czy źle?","Right or wrong?"],["Źle się czuję.","I don’t feel well."]]],
 ["Życie","Life","ZHIH-chyeh","",[["Takie jest życie.","That’s life."],["Życie jest piękne!","Life is beautiful!"]]]
]},
{"pl":"Jedzenie i sklep","en":"Food & shops","items":[
 ["Poproszę…","I’d like… / …please (when ordering)","poh-PROH-sheh","The go-to word at any counter. Literally “I’ll ask for”.",[["Poproszę sól.","The salt, please."],["Poproszę piwo.","A beer, please."]]],
 ["Chciałbym…","I would like…","HCHOW-bim","A man says chciałbym; a woman says chciałabym. ch sounds like Spanish j.",[["Chciałbym kawę.","I’d like a coffee."],["Chciałbym wodę, proszę.","I’d like some water, please."]]],
 ["Sól","Salt","sool","ó = u.",[["Poproszę sól.","The salt, please."],["Podasz mi sól?","Can you pass me the salt?"]]],
 ["Woda","Water","VOH-dah","w = v. When you ask for it: poproszę wodę.",[["Poproszę wodę.","Water, please."],["Woda jest zimna.","The water is cold."]]],
 ["Piwo","Beer","PEE-voh","",[["Poproszę piwo.","A beer, please."],["Jedno piwo, proszę.","One beer, please."]]],
 ["Kurczak","Chicken","KOOR-chahk","When you order it: poproszę kurczaka.",[["Poproszę kurczaka.","The chicken, please."],["Kurczak i makaron.","Chicken and pasta."]]],
 ["Makaron","Pasta","mah-KAH-ron","",[["Moje ulubione jedzenie to makaron.","My favorite food is pasta."],["Makaron z kurczakiem.","Pasta with chicken."]]],
 ["Czekolada","Chocolate","cheh-koh-LAH-dah","",[["Lubię czekoladę.","I like chocolate."],["Poproszę czekoladę.","A chocolate bar, please."]]],
 ["Kasza","Groats (buckwheat and other grains)","KAH-shah","A Polish staple, eaten like rice.",[["Kurczak z kaszą.","Chicken with buckwheat."],["Lubię kaszę.","I like kasza."]]],
 ["Dżem","Jam","jem","",[["Chleb z dżemem.","Bread with jam."],["Poproszę dżem.","Jam, please."]]],
 ["Sklep","Store / shop","sklep","",[["Idę do sklepu.","I’m going to the store."],["Gdzie jest sklep?","Where’s the store?"]]],
 ["Żabka","Poland’s big corner-shop chain (literally “little frog”)","ZHAHP-kah","There is one on nearly every Polish street corner.",[["Idę do Żabki.","I’m going to Żabka."],["Żabka to sklep.","Żabka is a shop."]]],
 ["Szef","Boss","shef","A head chef is szef kuchni.",[["Mój szef jest super.","My boss is great."],["Szef kuchni robi pierogi.","The head chef is making pierogi."]]],
 ["Kucharz","Cook","KOO-hahsh","ch sounds like Spanish j; a final rz sounds like sh.",[["Kucharz robi makaron.","The cook is making pasta."]]]
]},
{"pl":"Słowa z alfabetu","en":"Alphabet words","items":[
 ["Rower","Bike","ROH-ver","r is tapped, like the Spanish r in “pero”.",[["Mam rower.","I have a bike."],["Idę na rower.","I’m going for a bike ride."]]],
 ["Elektryczny","Electric","eh-lek-TRICH-nih","",[["Rower elektryczny.","An e-bike."],["Samochód elektryczny.","An electric car."]]],
 ["Las","Forest","lahs","",[["Idę do lasu.","I’m going to the forest."],["Las jest zielony.","The forest is green."]]],
 ["Góra","Mountain","GOO-rah","To the mountains = w góry; in the mountains = w górach.",[["Idę w góry.","I’m going to the mountains."],["Ta góra jest duża!","This mountain is big!"]]],
 ["Słońce","Sun","SWOHN-tseh","",[["Dzisiaj świeci słońce.","The sun is shining today."],["Słońce i morze.","Sun and sea."]]],
 ["Światło","Light","SHFYAHT-woh","",[["Zielone światło!","Green light!"],["Ćma lubi światło.","Moths like light."]]],
 ["Ulica","Street","oo-LEE-tsah","c = ts.",[["To moja ulica.","This is my street."],["Żabka jest na tej ulicy.","Żabka is on this street."]]],
 ["Rzeka","River","ZHEH-kah","",[["Wisła to rzeka.","The Vistula is a river."],["Idę nad rzekę.","I’m going down to the river."]]],
 ["Morze","Sea","MOH-zheh","rz = ż.",[["Idę nad morze.","I’m going to the seaside."],["Morze jest zimne.","The sea is cold."]]],
 ["Lot","Flight","lot","",[["Mój lot jest o ósmej.","My flight is at eight."],["Jaki był lot?","How was the flight?"]]],
 ["Lądowanie","Landing (of a plane)","lohn-doh-VAH-nyeh","Your notes say “land”: ląd is land, lądowanie is a plane’s landing.",[["Lądowanie o trzeciej.","Landing at three."]]],
 ["Lęk","Anxiety / fear","lenk","ę before k sounds like en.",[["Lęk przed lataniem.","Fear of flying."]]],
 ["Ćma","Moth","chmah","",[["Ćma lubi światło.","Moths like light."]]],
 ["Koń","Horse","koñ","ń is the Spanish ñ.",[["Koń jest duży.","The horse is big."]]],
 ["Żaba","Frog","ZHAH-bah","A little frog is a żabka.",[["Żaba jest zielona.","The frog is green."]]],
 ["Fakt","Fact","fahkt","",[["To fakt.","That’s a fact."]]],
 ["Hymn","Anthem","himn","h sounds like Spanish j.",[["Mazurek Dąbrowskiego to hymn Polski.","“Dąbrowski’s Mazurka” is Poland’s anthem."]]],
 ["Szafa","Wardrobe","SHAH-fah","",[["Dżinsy są w szafie.","The jeans are in the wardrobe."]]],
 ["Szkoła","School","SHKOH-wah","To school = do szkoły; at school = w szkole.",[["Idę do szkoły.","I’m going to school."],["Pracuję w szkole.","I work at a school."]]],
 ["Dzwonek","Bell / doorbell / ringtone","DZVOH-nek","",[["To mój dzwonek.","That’s my ringtone."]]],
 ["Wiedza","Knowledge","VYEH-dzah","",[["Wiedza to siła.","Knowledge is power."]]],
 ["Dżungla","Jungle","JOON-glah","",[["W Meksyku jest dżungla.","There’s jungle in Mexico."]]],
 ["Dżinsy","Jeans","JEEN-sih","Always plural.",[["Mam nowe dżinsy.","I have new jeans."]]]
]}
],
"alphabet":{
"letters":[
 ["A a","a, as in “father”",[["a ty?","and you?"]]],
 ["Ą ą","nasal “on”; at the end of a word ≈ o(w)",[["lądowanie","landing"],["pieniądze","money"]]],
 ["B b","b",[["być","to be"]]],
 ["C c","ts, as in “cats”",[["co to znaczy?","what does it mean?"]]],
 ["Ć ć","soft ch; spelled ci before a vowel",[["ćma","moth"],["pracować","to work"]]],
 ["D d","d",[["dobranoc","good night"]]],
 ["E e","e, as in “bed”",[["elektryczny","electric"]]],
 ["Ę ę","nasal “en”; at the end of a word ≈ e",[["lęk","anxiety"],["pracuję","I work"]]],
 ["F f","f",[["fakt","fact"]]],
 ["G g","hard g, as in “go”",[["góra","mountain"]]],
 ["H h","like Spanish j",[["hymn","anthem"]]],
 ["I i","ee; softens the letter before it",[["interesuję się","I’m into…"]]],
 ["J j","y, as in “yes”",[["jestem","I am"],["jest","is"]]],
 ["K k","k",[["kurczak","chicken"]]],
 ["L l","l",[["las","forest"]]],
 ["Ł ł","w, as in “water”",[["łatwy","easy"],["wypłata","paycheck"]]],
 ["M m","m",[["mam","I have"]]],
 ["N n","n",[["nie","no"]]],
 ["Ń ń","Spanish ñ; spelled ni before a vowel",[["koń","horse"],["dzień","day"]]],
 ["O o","o, as in “lot”",[["lot","flight"]]],
 ["Ó ó","oo, exactly like u",[["sól","salt"],["ósma","eight o’clock"]]],
 ["P p","p",[["piwo","beer"]]],
 ["R r","tapped, like Spanish “pero”",[["rower","bike"]]],
 ["S s","s",[["słońce","sun"]]],
 ["Ś ś","soft sh; spelled si before a vowel",[["światło","light"],["środa","Wednesday"]]],
 ["T t","t",[["tak","yes"]]],
 ["U u","oo",[["ulica","street"]]],
 ["W w","v",[["woda","water"]]],
 ["Y y","the i in “bit”, said further back",[["tydzień","week"]]],
 ["Z z","z",[["ze mną","with me"]]],
 ["Ź ź","soft zh; spelled zi before a vowel",[["źle","badly"]]],
 ["Ż ż","zh, the s in “measure”",[["żaba","frog"],["życie","life"]]]
],
"pairs":[
 ["ch","Like Spanish j, the same sound as h.",[["chciałbym","I would like"],["kucharz","cook"]]],
 ["cz","ch, as in “church”.",[["czas","time"],["czytać","to read"],["klucz","key"],["czekolada","chocolate"]]],
 ["sz","sh, as in “shop”.",[["szafa","wardrobe"],["szkoła","school"],["szef","boss"],["kasza","groats"]]],
 ["rz","The same sound as ż. After p, t or k it turns into sh: przepraszam, trzecia.",[["rzeka","river"],["rzadko","rarely"],["morze","sea"]]],
 ["dz","ds in “kids”, said as one sound.",[["dzwonek","bell"],["wiedza","knowledge"],["dzwoni mój telefon","my phone is ringing"]]],
 ["dź · dzi","A soft j with the tongue flat.",[["dzień","day"],["dziękuję","thank you"]]],
 ["dż","j, as in “job”.",[["dżem","jam"],["dżungla","jungle"],["dżinsy","jeans"]]],
 ["ci si zi ni","Before a vowel these spell the soft sounds ć, ś, ź and ń.",[["cię","you"],["się","oneself"],["zielony","green"],["nie","no"]]]
],
"tips":[
 ["h, ch","sound like your Spanish j: hymn, chciałbym"],
 ["j","is the Spanish y in “yo”: jestem"],
 ["ń","is ñ: koń, dzień"],
 ["r","is the tapped r in “pero”, never the English r: rower"],
 ["ó","is always u: sól, ósma"],
 ["c","is ts, never s or k: co, ulica"],
 ["w","is a real English v: woda"],
 ["ł","is the “hu” in huevo: łatwy"],
 ["y","has no Spanish match: the i in English “bit”, said further back: tydzień"],
 ["Stress","sits on the second-last syllable, like Spanish words without an accent mark: dzię-KU-ję, prze-PRA-szam"],
 ["q, v, x","only appear in borrowed words"]
]},
"dialogues":[
 {"t":"Poznajemy się","en":"Getting to know each other","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Dzień dobry! Jak masz na imię?","Hello! What’s your name?"],
  [1,"Mam na imię {B}. A ty?","My name is {B}. And you?"],
  [0,"Mam na imię {A}. Miło mi cię poznać!","My name is {A}. Nice to meet you!"],
  [1,"Mnie też miło!","Nice to meet you too!"]
 ]},
 {"t":"Jak się masz?","en":"How are you?","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Cześć! Jak się masz?","Hi! How are you?"],
  [1,"Dobrze, dziękuję. A ty?","Fine, thank you. And you?"],
  [0,"Też dobrze! Co robisz?","Fine too! What are you doing?"],
  [1,"Uczę się polskiego!","I’m learning Polish!"],
  [0,"Super!","Great!"]
 ]},
 {"t":"Na lekcji","en":"In class","fromClass":false,"names":["Lektorka","Kuba"],"you":1,"lines":[
  [0,"Przeczytaj, proszę: „rzeka”.","Read this, please: “rzeka”.","lektorka = language teacher"],
  [1,"Rzeka. Przepraszam, co to znaczy?","Rzeka. Sorry, what does it mean?"],
  [0,"Rzeka to „river”.","Rzeka is “river”."],
  [1,"Aha! A jak się mówi „sea” po polsku?","Oh! And how do you say “sea” in Polish?"],
  [0,"Morze.","Morze."],
  [1,"Nie rozumiem. Proszę powtórzyć, wolniej.","I don’t understand. Please repeat, slower."],
  [0,"Mo-rze.","Mo-rze."],
  [1,"Morze! Dziękuję!","Morze! Thank you!"]
 ]},
 {"t":"Mój ulubiony…","en":"My favorite…","fromClass":false,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Jaki jest twój ulubiony kolor?","What’s your favorite color?"],
  [1,"Mój ulubiony kolor to zielony. A twój?","My favorite color is green. And yours?","a twój? = and yours?"],
  [0,"Niebieski! Jakie jest twoje ulubione jedzenie?","Blue! What’s your favorite food?","niebieski = blue"],
  [1,"Moje ulubione jedzenie to makaron. A twoje?","My favorite food is pasta. And yours?"],
  [0,"Pierogi!","Pierogi!"],
  [1,"Super!","Great!"]
 ]},
 {"t":"W Żabce","en":"At Żabka","fromClass":false,"names":["Kasjerka","Kuba"],"you":1,"lines":[
  [0,"Dzień dobry!","Hello!","kasjerka = cashier"],
  [1,"Dzień dobry! Poproszę wodę i czekoladę.","Hello! Water and a chocolate bar, please."],
  [0,"Coś jeszcze?","Anything else?","coś jeszcze = anything else"],
  [1,"Nie, dziękuję.","No, thank you."],
  [0,"Proszę.","Here you go."],
  [1,"Dziękuję! Do widzenia!","Thank you! Goodbye!","do widzenia = goodbye (polite)"]
 ]},
 {"t":"Idziesz ze mną?","en":"Coming with me?","fromClass":false,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Cześć! Co robisz?","Hi! What are you up to?"],
  [1,"Idę do sklepu. Idziesz ze mną?","I’m going to the store. Are you coming with me?","idziesz = are you going"],
  [0,"Nie, dziękuję. Nie mam czasu.","No, thanks. I don’t have time."],
  [1,"Dobrze. A w środę? Idę na rower.","OK. And on Wednesday? I’m going for a bike ride."],
  [0,"Tak! Super!","Yes! Great!"],
  [1,"Do środy!","See you Wednesday!","do środy = see you Wednesday (literally “until Wednesday”)"]
 ]},
 {"t":"Przy stole","en":"At the table","fromClass":false,"names":["Kuba","Ola"],"you":0,"lines":[
  [0,"Poproszę sól.","The salt, please."],
  [1,"Proszę.","Here you go."],
  [0,"Dziękuję! Nie jadłem cały dzień.","Thanks! I haven’t eaten all day."],
  [1,"Chcesz piwo?","Do you want a beer?","chcesz = do you want"],
  [0,"Tak, poproszę!","Yes, please!"],
  [1,"Proszę. Smacznego!","Here you go. Enjoy your meal!","smacznego = enjoy your meal"]
 ]}
],
"story":{
"t":"Koń w Żabce","en":"A horse at Żabka",
"paras":[
 [["Cześć! Mam na imię Zenek.","Hi! My name is Zenek."],["Jestem koniem.","I’m a horse."],["Jestem z Meksyku, ale uczę się polskiego.","I’m from Mexico, but I’m learning Polish."],["Polski nie jest łatwy!","Polish isn’t easy!"]],
 [["Jest środa, trzecia piętnaście.","It’s Wednesday, 3:15."],["Nie jadłem cały dzień.","I haven’t eaten all day."],["Idę do sklepu.","I’m going to the store."],["Nie, nie idę – jadę! Mam rower!","No wait, I’m not walking, I’m riding! I have a bike!"],["Koń na rowerze? Tak!","A horse on a bike? Yes!"],["To nie jest łatwe.","It isn’t easy."]],
 [["W Żabce jest żaba.","In Żabka there is a frog."],["Ma zielone dżinsy i zielony telefon.","She has green jeans and a green phone."]],
 [["– Dzień dobry! Jak masz na imię?","– Hello! What’s your name?"]],
 [["– Mam na imię Zenek. A ty?","– My name is Zenek. And you?"]],
 [["– Mam na imię Ola.","– My name is Ola."],["Pracuję w Żabce.","I work at Żabka."],["Miło mi cię poznać!","Nice to meet you!"]],
 [["– Mnie też miło!","– Nice to meet you too!"]],
 [["– Poproszę kurczaka i makaron.","– Chicken and pasta, please."]],
 [["– Nie ma.","– There isn’t any."]],
 [["– Przepraszam, nie rozumiem.","– Sorry, I don’t understand."],["Proszę powtórzyć.","Please say that again."],["Wolniej, proszę.","Slower, please."]],
 [["– Nie. Ma. Kur-cza-ka.","– There. Is. No. Chick-en."]],
 [["– Aha. A co jest?","– Oh. So what is there?"]],
 [["– Jest dżem, czekolada i sól.","– There’s jam, chocolate and salt."]],
 [["– Hmm. Jakie jest twoje ulubione jedzenie?","– Hmm. What’s your favorite food?"]],
 [["– Moje ulubione jedzenie to muchy.","– My favorite food is flies."]],
 [["– Muchy? Co to znaczy?","– Muchy? What does that mean?"]],
 [["Na lampie jest ćma.","There’s a moth on the lamp."],["Ćma lubi światło.","The moth likes the light."],["Ola patrzy na ćmę.","Ola looks at the moth."]],
 [["– Ćma! Super!","– A moth! Great!"]],
 [["– Nie, nie, nie! Ćma to moja przyjaciółka!","– No, no, no! The moth is my friend!"]],
 [["– Dziękuję! – mówi ćma.","– Thank you! – says the moth."]],
 [["– Dobrze. Poproszę czekoladę, dżem i sól.","– OK. Chocolate, jam and salt, please."]],
 [["– Coś jeszcze?","– Anything else?"]],
 [["– Tak. Poproszę piwo.","– Yes. A beer, please."]],
 [["– Proszę. Smacznego!","– Here you go. Enjoy!"]],
 [["Czekolada z dżemem i solą…","Chocolate with jam and salt…"],["Hmm.","Hmm."],["Źle się czuję.","I don’t feel so good."]],
 [["Dzwoni mój telefon.","My phone is ringing."],["To mój szef.","It’s my boss."],["Mój szef to kucharz.","My boss is a cook."]],
 [["– Cześć, tu szef.","– Hi, it’s the boss."],["Co robisz?","What are you up to?"],["Mam kurczaka i makaron!","I have chicken and pasta!"]],
 [["– Super! Idę!","– Great! I’m coming!"]],
 [["Ale… gdzie jest mój klucz?","But… where’s my key?"],["Gdzie jest mój rower?","Where’s my bike?"],["Nie wiem.","I don’t know."]],
 [["– Idziesz ze mną?","– Are you coming with me?"]],
 [["– Tak! Interesuję się makaronem.","– Yes! I am interested in pasta."]],
 [["Idziemy: koń, żaba i ćma.","Off we go: a horse, a frog and a moth."],["Pieszo.","On foot."],["Takie jest życie.","That’s life."]]
],
"words":[
 ["koniem, żabą","koń and żaba after jest: Zenek jest koniem, Ola jest żabą (like Jestem nauczycielem)"],
 ["ale","but"],
 ["jadę","I’m riding / driving (not on foot)"],
 ["na rowerze","on a bike"],
 ["ma","she / he has"],
 ["zielone dżinsy","green jeans (plural, so zielone)"],
 ["nie ma","there isn’t any"],
 ["a co jest?","so what is there?"],
 ["muchy","flies"],
 ["na lampie","on the lamp"],
 ["lubi","likes"],
 ["patrzy na","looks at"],
 ["przyjaciółka","friend (female; ćma is a feminine word)"],
 ["mówi","says"],
 ["coś jeszcze?","anything else?"],
 ["smacznego","enjoy your meal"],
 ["tu szef","it’s the boss (on the phone)"],
 ["idziemy","we’re going"],
 ["pieszo","on foot"]
],
"check":[
 ["Zenek jest żabą.",false,"Zenek jest koniem. Ola jest żabą."],
 ["Ola pracuje w Żabce.",true,"Ola says: „Pracuję w Żabce.”"],
 ["Ola lubi muchy.",true,"Her favorite food is muchy, flies."],
 ["Czekolada z dżemem i solą jest super.",false,"After one bite Zenek says: „Źle się czuję.”"]
]}
},
{
"id":"l2","n":2,"date":"26.11.2026","title":"Ile masz lat?","en":"How old are you?",
"intro":"Most of the board repeated lesson 1, so only the new material is here, plus two small updates at the end. Where the notes had a slip, the standard form is shown with a note.",
"groups":[
{"pl":"Byłem na siłowni","en":"Where I was, where I’m going","items":[
 ["byłem / byłam","I was (man / woman)","BIH-wem · BIH-wahm","Your notes have byłam, the form a woman uses. As a man you say byłem. Same pattern as jadłem / jadłam.",[["Wczoraj byłem na siłowni.","Yesterday I was at the gym."],["Byłem w sklepie.","I was at the store."]]],
 ["Siłownia","Gym","shee-WOV-nyah","ł sounds like w.",[["Gdzie jest siłownia?","Where’s the gym?"],["Lubię siłownię.","I like the gym."]]],
 ["Na siłowni","At the gym","nah shee-WOV-nee","Where you are: na siłowni. Where you’re heading: na siłownię.",[["Byłem na siłowni.","I was at the gym."],["Jestem na siłowni.","I’m at the gym."]]],
 ["Idę na siłownię","I’m going to the gym","EE-deh nah shee-WOV-nyeh","Your notes have “siłownie”; the ending is -ę: siłownię.",[["Idę na siłownię. Idziesz ze mną?","I’m going to the gym. Coming with me?"],["Rano idę na siłownię.","In the morning I go to the gym."]]],
 ["Jadę rowerem","I’m going by bike","YAH-deh roh-VEH-rem","Your notes list “idę na rower” for this, but that means “I’m going for a bike ride”. To say you travel by bike: jadę rowerem.",[["Jadę rowerem do sklepu.","I’m riding my bike to the store."],["Nie idę – jadę rowerem!","I’m not walking, I’m going by bike!"]]]
]},
{"pl":"Liczby 0–10","en":"Numbers 0–10","items":[
 ["Liczby","Numbers (for counting)","LEECH-bih","The board heading says numery. A numer names something: numer telefonu, numer domu. For counting, the word is liczby (one: liczba).",[["Liczby od zera do stu.","Numbers from zero to a hundred."]]],
 ["Zero","0","ZEH-roh","Your tutor’s tip: listen to the Lady Pank song „Mniej niż zero” (“Less than zero”).",[["Zero problemów!","No problem at all!"]]],
 ["Jeden","1","YEH-den","It changes to match its word: jeden brat, jedna siostra, jedno piwo. After mam: jednego brata, jedną siostrę.",[["Jedno piwo, proszę.","One beer, please."],["Mam jednego brata.","I have one brother."]]],
 ["Dwa","2","dvah","With feminine words it becomes dwie: dwie siostry, dwie kawy.",[["Dwa piwa, proszę.","Two beers, please."],["Mam dwie siostry.","I have two sisters."]]],
 ["Trzy","3","tshih","trz sounds like tsh.",[["Trzy kawy, proszę.","Three coffees, please."]]],
 ["Cztery","4","CHTEH-rih","",[["Cztery dni.","Four days."]]],
 ["Pięć","5","pyench","From five up, the word after the number changes: pięć lat, pięć minut, pięć złotych.",[["Pięć minut!","Five minutes!"]]],
 ["Sześć","6","sheshch","",[["Poproszę sześć jajek.","Six eggs, please."]]],
 ["Siedem","7","SHYEH-dem","",[["Siedem dni w tygodniu.","Seven days in a week."]]],
 ["Osiem","8","OH-shyem","Not the same as ósma (eight o’clock) from lesson 1.",[["Pracuję osiem godzin.","I work eight hours."]]],
 ["Dziewięć","9","JYEH-vyench","",[["Mam dziewięć lat.","I’m nine years old."]]],
 ["Dziesięć","10","JYEH-shench","",[["To kosztuje dziesięć złotych.","That costs ten zlotys."]]]
]},
{"pl":"Liczby 11–21","en":"Numbers 11–21","items":[
 ["Jedenaście","11","yeh-deh-NAHSH-chyeh","11 to 19 all end in -naście, like the English -teen.",[["Jedenaście minut.","Eleven minutes."]]],
 ["Dwanaście","12","dvah-NAHSH-chyeh","",[["Dwanaście miesięcy.","Twelve months."]]],
 ["Trzynaście","13","tshih-NAHSH-chyeh","",[["Trzynaście złotych.","Thirteen zlotys."]]],
 ["Czternaście","14","chter-NAHSH-chyeh","",[["Czternaście dni to dwa tygodnie.","Fourteen days is two weeks."]]],
 ["Piętnaście","15","pyent-NAHSH-chyeh","You know it from trzecia piętnaście (3:15).",[["Piętnaście minut.","Fifteen minutes."]]],
 ["Szesnaście","16","shes-NAHSH-chyeh","",[["Mam szesnaście lat.","I’m sixteen."]]],
 ["Siedemnaście","17","shyeh-dem-NAHSH-chyeh","",[["Siedemnaście złotych.","Seventeen zlotys."]]],
 ["Osiemnaście","18","oh-shyem-NAHSH-chyeh","",[["Mam osiemnaście lat!","I’m eighteen!"]]],
 ["Dziewiętnaście","19","jyeh-vyent-NAHSH-chyeh","",[["Dziewiętnaście minut.","Nineteen minutes."]]],
 ["Dwadzieścia","20","dvah-JYESH-chyah","",[["Dwadzieścia złotych.","Twenty zlotys."]]],
 ["Dwadzieścia jeden","21","dvah-JYESH-chyah YEH-den","Build bigger numbers the same way: dwadzieścia dwa (22), trzydzieści siedem (37).",[["Mam dwadzieścia jeden lat.","I’m twenty-one."]]]
]},
{"pl":"Dziesiątki i sto","en":"Tens and a hundred","items":[
 ["Trzydzieści","30","tshih-JYESH-chee","",[["Trzydzieści minut.","Thirty minutes."]]],
 ["Czterdzieści","40","chter-JYESH-chee","",[["Czterdzieści lat.","Forty years."]]],
 ["Pięćdziesiąt","50","pyen-JYEH-shont","From 50 to 90 the ending is -dziesiąt.",[["Pięćdziesiąt złotych.","Fifty zlotys."]]],
 ["Sześćdziesiąt","60","shezh-JYEH-shont","",[["Sześćdziesiąt minut to godzina.","Sixty minutes is an hour."]]],
 ["Siedemdziesiąt","70","shyeh-dem-JYEH-shont","Your notes have “siedemdziesiat”; it ends in -siąt, with ą.",[["Siedemdziesiąt lat.","Seventy years."]]],
 ["Osiemdziesiąt","80","oh-shyem-JYEH-shont","",[["Osiemdziesiąt złotych.","Eighty zlotys."]]],
 ["Dziewięćdziesiąt","90","jyeh-vyen-JYEH-shont","Your notes have “dziewięćdziesiat”; it ends in -siąt, with ą.",[["Dziewięćdziesiąt minut.","Ninety minutes."]]],
 ["Sto","100","stoh","„Sto lat!” (“a hundred years”) is the Polish birthday song, your tutor’s tip for learning.",[["Sto lat!","Happy birthday! (literally “a hundred years”)"],["Sto procent!","A hundred percent!"]]]
]},
{"pl":"Wiek i rodzina","en":"Age and family","items":[
 ["Ile masz lat?","How old are you?","EE-leh mahsh laht","Literally “how many years do you have?”, just like ¿Cuántos años tienes?",[["– Ile masz lat? – Mam dwadzieścia dziewięć lat.","– How old are you? – I’m 29."]]],
 ["Mam … lat","I’m … years old","mahm … laht","After 2, 3 or 4 (and 22–24, 32–34…) it’s lata instead: mam dwadzieścia trzy lata. 12, 13 and 14 still take lat. One year old: mam rok.",[["Mam trzydzieści lat.","I’m thirty."],["Mam dwadzieścia trzy lata.","I’m twenty-three."]]],
 ["lata · lat","years (after a number)","LAH-tah · laht","2, 3, 4 → lata. 5 to 21 → lat. After that, numbers ending in 2, 3, 4 take lata again (22, 33, 44), and the rest take lat. Złote / złotych work the same way.",[["Mój brat ma dwadzieścia cztery lata.","My brother is 24."],["Moja siostra ma dwadzieścia pięć lat.","My sister is 25."]]],
 ["Ma","He / she has","mah","mam = I have, masz = you have, ma = he or she has.",[["Mój brat ma rower.","My brother has a bike."],["Ona ma dwa lata.","She’s two years old."]]],
 ["Ile lat ma twój brat?","How old is your brother?","EE-leh laht mah tfooy braht","Your notes have “ile twój brat ma lat?”, which also works; this word order is the most common.",[["– Ile lat ma twój brat? – Mój brat ma dwadzieścia cztery lata.","– How old is your brother? – My brother is 24."],["Ile lat ma twoja siostra?","How old is your sister?"]]],
 ["Rodzeństwo","Siblings","roh-DZEN-stfoh","One word for brothers and sisters together.",[["Moje rodzeństwo jest super.","My siblings are great."]]],
 ["Ile masz rodzeństwa?","How many siblings do you have?","EE-leh mahsh roh-DZEN-stfah","After ile, rodzeństwo becomes rodzeństwa.",[["– Ile masz rodzeństwa? – Mam jednego brata.","– How many siblings do you have? – I have one brother."],["Nie mam rodzeństwa.","I don’t have any siblings."]]],
 ["Brat","Brother","braht","",[["To mój brat.","This is my brother."],["Mój brat ma dwadzieścia cztery lata.","My brother is 24."]]],
 ["Siostra","Sister","SHYOS-trah","",[["To moja siostra.","This is my sister."],["Moja siostra ma dwadzieścia pięć lat.","My sister is 25."]]],
 ["Mam jednego brata","I have one brother","mahm yed-NEH-goh BRAH-tah","After mam, brat becomes brata and jeden becomes jednego.",[["Mam jednego brata i jedną siostrę.","I have one brother and one sister."]]],
 ["Mam jedną siostrę","I have one sister","mahm YED-noh SHYOS-treh","After mam, siostra becomes siostrę and jedna becomes jedną. Two sisters: dwie siostry.",[["Mam dwie siostry.","I have two sisters."]]]
]},
{"pl":"Numer telefonu","en":"Phone numbers","items":[
 ["Jaki masz numer telefonu?","What’s your phone number?","YAH-kee mahsh NOO-mer teh-leh-FOH-noo","Literally “what phone number do you have?”",[["Przepraszam, jaki masz numer telefonu?","Excuse me, what’s your phone number?"]]],
 ["Mój numer telefonu to…","My phone number is…","mooy NOO-mer teh-leh-FOH-noo toh","Your notes have “jest to” and “to jest”; plain to is the most common. Say the digits in groups of three.",[["Mój numer telefonu to jeden dwa trzy, cztery pięć sześć, siedem osiem dziewięć.","My phone number is 123 456 789. (made up)"]]],
 ["Numer","Number (of a phone, room or house)","NOO-mer","A numer names something. For counting, use liczba.",[["Jaki jest twój numer?","What’s your number?"],["Numer domu.","House number."]]],
 ["Telefon","Phone","teh-LEH-fon","",[["Gdzie jest mój telefon?","Where’s my phone?"],["Dzwoni telefon.","The phone is ringing."]]]
]},
{"pl":"Powtórka","en":"Updates to lesson 1","items":[
 ["Proszę powtórzyć słowo","Please repeat the word","PROH-sheh pof-TOO-zhihch SWOH-voh","słowo = word. You met it last time in nie znam tego słowa.",[["Przepraszam, proszę powtórzyć słowo.","Sorry, please repeat the word."]]],
 ["Mój ulubiony kolor to jest zielony","My favorite color is green","mooy oo-loo-BYOH-nih KOH-lor toh yest zhyeh-LOH-nih","Your notes say to jest here; last lesson had just to. In speech both are fine; to alone is the neater version.",[["Moje ulubione jedzenie to jest makaron.","My favorite food is pasta."]]]
]}
],
"dialogues":[
 {"t":"Gdzie byłeś?","en":"Where were you?","fromClass":false,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Cześć! Gdzie byłeś?","Hi! Where were you?","gdzie byłeś? = where were you? (to a man)"],
  [1,"Byłem na siłowni.","I was at the gym."],
  [0,"Ja też byłam na siłowni!","I was at the gym too!","ja też = me too"],
  [1,"Super! Jutro idę na siłownię. Idziesz ze mną?","Great! Tomorrow I’m going to the gym. Are you coming with me?","jutro = tomorrow"],
  [0,"Tak! Jadę rowerem.","Yes! I’m going by bike."],
  [1,"Ja też!","Me too!"]
 ]},
 {"t":"Ile masz lat?","en":"How old are you?","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Ile masz lat?","How old are you?"],
  [1,"Mam dwadzieścia osiem lat. A ty?","I’m 28. And you?"],
  [0,"Mam trzydzieści dwa lata.","I’m 32.","lata after a number ending in 2, 3 or 4"],
  [1,"Ile masz rodzeństwa?","How many siblings do you have?"],
  [0,"Mam jednego brata i jedną siostrę.","I have one brother and one sister."],
  [1,"Ile lat ma twój brat?","How old is your brother?"],
  [0,"Mój brat ma dwadzieścia cztery lata.","My brother is 24."],
  [1,"A siostra?","And your sister?"],
  [0,"Moja siostra ma czternaście lat.","My sister is 14."]
 ]},
 {"t":"Numer telefonu","en":"Phone number","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Jaki masz numer telefonu?","What’s your phone number?"],
  [1,"Mój numer telefonu to jeden dwa trzy, cztery pięć sześć, siedem osiem dziewięć.","My phone number is 123 456 789."],
  [0,"Przepraszam, nie rozumiem. Wolniej, proszę.","Sorry, I don’t understand. Slower, please."],
  [1,"Jeden, dwa, trzy… cztery, pięć, sześć… siedem, osiem, dziewięć.","One, two, three… four, five, six… seven, eight, nine."],
  [0,"Aha! To łatwe!","Oh! That’s easy!"],
  [1,"Tak. To nie jest mój numer. To przykład!","Yes. That’s not my number. It’s an example!","przykład = example"]
 ]},
 {"t":"Ile to kosztuje?","en":"How much is it?","fromClass":false,"names":["Kasjerka","Kuba"],"you":1,"lines":[
  [0,"Dzień dobry!","Hello!"],
  [1,"Dzień dobry! Poproszę dwa piwa i wodę.","Hello! Two beers and a water, please."],
  [0,"Coś jeszcze?","Anything else?"],
  [1,"Ile kosztuje czekolada?","How much is the chocolate?","ile kosztuje? = how much is it?"],
  [0,"Pięć złotych.","Five zlotys.","złoty = the Polish currency; pięć złotych"],
  [1,"Dobrze, poproszę.","OK, I’ll take it."],
  [0,"Razem dwadzieścia dwa złote.","That’s twenty-two zlotys altogether.","razem = altogether; 22 → złote, like lata"],
  [1,"Proszę. Dziękuję! Do widzenia!","Here you go. Thank you! Goodbye!"]
 ]}
],
"story":{
"t":"Zenek na siłowni","en":"Zenek at the gym",
"paras":[
 [["Cześć! To ja, Zenek, koń z Meksyku.","Hi! It’s me, Zenek, the horse from Mexico."],["Wczoraj byłem w Żabce.","Yesterday I was at Żabka."],["Dzisiaj idę na siłownię.","Today I’m going to the gym."]],
 [["Mój rower? Nie wiem, gdzie jest.","My bike? I don’t know where it is."],["Idę pieszo.","I’m walking."]],
 [["Na siłowni jest Ola, żaba z Żabki.","At the gym there’s Ola, the frog from Żabka."],["Ola podnosi sto kilogramów.","Ola is lifting a hundred kilos."],["Sto!","A hundred!"]],
 [["– Cześć! Ile masz lat? – pyta Ola.","– Hi! How old are you? – asks Ola."]],
 [["– Mam siedem lat. A ty?","– I’m seven. And you?"]],
 [["– Mam dwa lata.","– I’m two."]],
 [["– Dwa lata i sto kilogramów? Super!","– Two years old and a hundred kilos? Great!"]],
 [["– Ile masz rodzeństwa?","– How many siblings do you have?"]],
 [["– Mam sto sióstr!","– I have a hundred sisters!"]],
 [["– Sto?","– A hundred?"]],
 [["– Tak. Żaby mają dużo rodzeństwa.","– Yes. Frogs have lots of siblings."],["A ty?","And you?"]],
 [["– Mam jednego brata.","– I have one brother."],["Ma dziewięć lat i jest osłem.","He’s nine and he’s a donkey."]],
 [["– Osłem?","– A donkey?"]],
 [["– Tak. Takie jest życie.","– Yes. That’s life."]],
 [["– Jaki masz numer telefonu?","– What’s your phone number?"]],
 [["– Mój numer telefonu to… zero, zero, zero, siedem.","– My phone number is… zero, zero, zero, seven."]],
 [["– To nie jest numer telefonu!","– That’s not a phone number!"]],
 [["– Przepraszam. Jestem koniem.","– Sorry. I’m a horse."]],
 [["Zenek podnosi pięć kilogramów.","Zenek lifts five kilos."],["Pięć. Nie sto.","Five. Not a hundred."]],
 [["– Jutro też idziesz na siłownię? – pyta Ola.","– Are you going to the gym tomorrow too? – asks Ola."]],
 [["– Nie wiem. Jestem zmęczony. Dobranoc!","– I don’t know. I’m tired. Good night!"]],
 [["Takie jest życie konia.","Such is the life of a horse."]]
],
"words":[
 ["to ja","it’s me"],
 ["wczoraj","yesterday"],
 ["dzisiaj","today"],
 ["gdzie","where"],
 ["pieszo","on foot"],
 ["podnosi","lifts"],
 ["kilogramów","kilos (after a number from 5 up)"],
 ["pyta","asks"],
 ["sióstr","sisters (after sto)"],
 ["żaby","frogs"],
 ["mają","they have"],
 ["dużo","a lot, lots of"],
 ["osioł · jest osłem","donkey · he is a donkey"],
 ["jutro","tomorrow"],
 ["zmęczony","tired (said by a man)"],
 ["życie konia","the life of a horse"]
],
"check":[
 ["Zenek był wczoraj w Żabce.",true,"Zenek says: „Wczoraj byłem w Żabce.” (był = he was)"],
 ["Ola ma siedem lat.",false,"Ola ma dwa lata. Zenek ma siedem lat."],
 ["Brat Zenka jest koniem.",false,"Brat Zenka jest osłem. (Zenka = Zenek’s)"],
 ["Zenek podnosi sto kilogramów.",false,"Zenek podnosi pięć kilogramów. Sto podnosi Ola."]
]}
},
{
"id":"l3","n":3,"date":"30.11.2026","title":"Co lubisz robić?","en":"What do you like to do?",
"intro":"New this time: lubić and robić in every form, six new words, saying what you like doing, and the rok / lata / lat rule. The numbers sheet repeated lesson 2 (jedna, jedno and dwie are on the Jeden and Dwa cards there).",
"groups":[
{"pl":"Lubić","en":"To like","items":[
 ["Lubić","To like","LOO-beech","Unlike Spanish me gusta, the person who likes is the subject: lubię kawę = I like coffee. Lubię + another verb = I like to…: lubię czytać.",[["Lubię czytać.","I like reading."],["Co lubisz?","What do you like?"]]],
 ["Ja lubię","I like","yah LOO-byeh","Polish usually drops ja: lubię alone already means “I like”. Say ja to stress it.",[["Lubię kawę.","I like coffee."],["Ja lubię czytać, a ty?","I like reading, and you?"]]],
 ["Ty lubisz","You like","tih LOO-beesh","",[["Lubisz psy?","Do you like dogs?"],["Co lubisz?","What do you like?"]]],
 ["On / ona / ono lubi","He / she / it likes","on · OH-nah · OH-noh LOO-bee","ono is for neuter words, like dziecko (child).",[["Ona lubi czekoladę.","She likes chocolate."],["On lubi grać w szachy.","He likes playing chess."]]],
 ["My lubimy","We like","mih loo-BEE-mih","",[["Lubimy pierogi.","We like pierogi."]]],
 ["Wy lubicie","You (all) like","vih loo-BEE-chyeh","wy is “you” for more than one person.",[["Lubicie psy?","Do you all like dogs?"]]],
 ["Oni / one lubią","They like","OH-nee · OH-neh LOO-byoh","oni for a group with at least one man; one for women only, or for animals and things.",[["Oni lubią sport.","They like sports."],["Psy lubią spacery.","Dogs like walks."]]]
]},
{"pl":"Robić","en":"To do","items":[
 ["Robić","To do / to make","ROH-beech","It also means “to make”: robię kawę (I’m making coffee).",[["Co robisz?","What are you doing?"],["Robię kawę.","I’m making coffee."]]],
 ["Ja robię","I do","yah ROH-byeh","Polish doubles the “no”: nic nie robię = I’m doing nothing (literally “nothing I don’t do”).",[["Robię zakupy.","I’m doing the shopping."],["Nic nie robię.","I’m not doing anything."]]],
 ["Ty robisz","You do","tih ROH-beesh","",[["Co robisz jutro?","What are you doing tomorrow?"]]],
 ["On / ona / ono robi","He / she / it does","on · OH-nah · OH-noh ROH-bee","",[["Co robi twój brat?","What does your brother do?"],["Ona robi pierogi.","She’s making pierogi."]]],
 ["My robimy","We do","mih roh-BEE-mih","",[["Co robimy dzisiaj?","What are we doing today?"]]],
 ["Wy robicie","You (all) do","vih roh-BEE-chyeh","",[["Co robicie w weekend?","What are you all doing on the weekend?"]]],
 ["Oni / one robią","They do","OH-nee · OH-neh ROH-byoh","",[["Co oni robią?","What are they doing?"]]]
]},
{"pl":"Nowe słowa","en":"New words","items":[
 ["Pies","Dog","pyes","The plural drops the e: pies → psy. After mam it becomes psa: mam psa.",[["Mam psa.","I have a dog."],["Pies lubi spacery.","The dog likes walks."]]],
 ["Psy","Dogs","psih","",[["Lubię psy.","I like dogs."],["Psy lubią spacery.","Dogs like walks."]]],
 ["Książka","Book","KSHOHNSH-kah","ż before k sounds like sh. When you read one: czytam książkę.",[["Czytam książkę.","I’m reading a book."],["To moja ulubiona książka.","This is my favorite book."]]],
 ["Iść","To go (on foot)","eeshch","Your board: iść do… (go to a place): idę do sklepu. Some places take na: idę na siłownię. Forms: idę, idziesz, idzie.",[["Muszę iść.","I have to go."],["Chcesz iść do kina?","Do you want to go to the movies?"]]],
 ["Grać","To play","grahch","Your board: grać w… for games and sports: gram w tenisa, gram w szachy. Forms: gram, grasz, gra.",[["Gram w tenisa.","I play tennis."],["Grasz w szachy?","Do you play chess?"]]],
 ["Oglądać","To watch","oh-GLOHN-dahch","Forms: oglądam, oglądasz, ogląda.",[["Oglądam film.","I’m watching a movie."],["Lubię oglądać filmy.","I like watching movies."]]],
 ["Sprzątać","To clean (tidy up)","SPSHOHN-tahch","prz sounds like psh. Forms: sprzątam, sprzątasz, sprząta.",[["Nie lubię sprzątać.","I don’t like cleaning."],["W sobotę sprzątam dom.","On Saturday I clean the house."]]]
]},
{"pl":"Co lubisz robić?","en":"Talking about what you like","items":[
 ["Co lubisz?","What do you like?","tsoh LOO-beesh","",[["– Co lubisz? – Lubię czytać.","– What do you like? – I like reading."]]],
 ["Co lubisz robić, kiedy masz czas?","What do you like to do when you have time?","tsoh LOO-beesh ROH-beech, KYEH-dih mahsh chahs","Answer with lubię + a verb: lubię czytać, lubię grać w tenisa.",[["– Co lubisz robić, kiedy masz czas? – Lubię oglądać filmy.","– What do you like to do when you have time? – I like watching movies."]]],
 ["Kiedy","When","KYEH-dih","",[["Kiedy masz czas?","When do you have time?"],["Kiedy jest lekcja?","When is the lesson?"]]],
 ["Nie lubię…","I don’t like…","nyeh LOO-byeh","After nie, a thing you don’t like changes its ending: lubię kawę → nie lubię kawy. A verb stays the same: nie lubię sprzątać.",[["Nie lubię sprzątać.","I don’t like cleaning."],["Nie lubię kawy.","I don’t like coffee."]]]
]},
{"pl":"Rok, lata, lat","en":"Years after a number","items":[
 ["Rok","A year / one year old","rok","The board’s rule: 1 rok · 2–4 lata · 5–21 lat. After 21, numbers ending in 2, 3 or 4 take lata (22, 43…); numbers ending in 5–9, 0 or 1 take lat (25, 30, 51…).",[["Mój pies ma rok.","My dog is one year old."],["Rok ma dwanaście miesięcy.","A year has twelve months."]]],
 ["Mam dwanaście lat","I’m 12","mahm dvah-NAHSH-chyeh laht","12, 13 and 14 end in 2, 3, 4 but still take lat.",[["– Ile masz lat? – Mam dwanaście lat.","– How old are you? – I’m 12."]]],
 ["Mam dwadzieścia cztery lata","I’m 24","mahm dvah-JYESH-chyah CHTEH-rih LAH-tah","Ends in 4, so lata.",[["Moja siostra ma dwadzieścia cztery lata.","My sister is 24."]]],
 ["Mam czterdzieści trzy lata","I’m 43","mahm chter-JYESH-chee tshih LAH-tah","Ends in 3, so lata.",[["Mój szef ma czterdzieści trzy lata.","My boss is 43."]]],
 ["Mam pięćdziesiąt jeden lat","I’m 51","mahm pyen-JYEH-shont YEH-den laht","Ends in 1 (but isn’t just 1), so lat.",[["Mój sąsiad ma pięćdziesiąt jeden lat.","My neighbor is 51."]]]
]}
],
"dialogues":[
 {"t":"Co lubisz robić?","en":"What do you like to do?","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Co lubisz robić, kiedy masz czas?","What do you like to do when you have time?"],
  [1,"Lubię czytać. A ty?","I like reading. And you?"],
  [0,"Lubię grać w tenisa i oglądać filmy.","I like playing tennis and watching movies."],
  [1,"Lubisz sprzątać?","Do you like cleaning?"],
  [0,"Nie! Nie lubię sprzątać!","No! I don’t like cleaning!"],
  [1,"Ja też nie.","Me neither.","ja też nie = me neither"]
 ]},
 {"t":"Pies","en":"The dog","fromClass":false,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Masz psa?","Do you have a dog?"],
  [1,"Tak, mam psa. Ma dwa lata.","Yes, I have a dog. He’s two."],
  [0,"Co lubi robić?","What does he like to do?"],
  [1,"Lubi spacery i… książki.","He likes walks and… books.","spacery = walks"],
  [0,"Książki? Pies czyta?","Books? The dog reads?"],
  [1,"Nie, nie czyta. Je!","No, he doesn’t read them. He eats them!","je = eats"]
 ]},
 {"t":"Co robicie?","en":"What are you all doing?","fromClass":false,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Cześć! Co robicie?","Hi! What are you all doing?"],
  [1,"Sprzątamy.","We’re cleaning."],
  [0,"Sprzątacie? W sobotę?","You’re cleaning? On a Saturday?","w sobotę = on Saturday"],
  [1,"Tak. A ty, co robisz?","Yes. And you, what are you doing?"],
  [0,"Idę na siłownię, a potem do kina.","I’m going to the gym, and then to the movies.","potem = then; kino → do kina"],
  [1,"Super. My nie lubimy sprzątać…","Great. We don’t like cleaning…"],
  [0,"Kto lubi?","Who does?","kto = who"]
 ]},
 {"t":"Ile lat ma twój pies?","en":"How old is your dog?","fromClass":false,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Ile lat ma twój pies?","How old is your dog?"],
  [1,"Mój pies ma rok. A twój?","My dog is one. And yours?"],
  [0,"Mój pies ma czternaście lat.","My dog is fourteen."],
  [1,"Czternaście? To dużo!","Fourteen? That’s a lot!","to dużo = that’s a lot"],
  [0,"Tak. A mój kot ma dwadzieścia dwa lata!","Yes. And my cat is twenty-two!","kot = cat"],
  [1,"Dwadzieścia dwa lata? Super kot!","Twenty-two? What a cat!"]
 ]}
],
"story":{
"t":"Zenek i Burek","en":"Zenek and Burek",
"paras":[
 [["Jest sobota.","It’s Saturday."],["Zenek ma czas.","Zenek has time."]],
 [["Co lubi robić Zenek, kiedy ma czas?","What does Zenek like to do when he has time?"]],
 [["Lubi czytać książki.","He likes reading books."],["Lubi oglądać filmy.","He likes watching movies."],["Lubi grać w szachy z Olą.","He likes playing chess with Ola."],["Nie lubi sprzątać.","He doesn’t like cleaning."]],
 [["Dzisiaj Zenek idzie do Oli.","Today Zenek is going to Ola’s place."],["Ola ma psa.","Ola has a dog."],["Pies ma rok i ma na imię Burek.","The dog is one year old and his name is Burek."]],
 [["– Cześć! Co robisz? – pyta Zenek.","– Hi! What are you doing? – asks Zenek."]],
 [["– Sprzątam – mówi Ola.","– I’m cleaning – says Ola."]],
 [["– Sprzątasz? W sobotę?","– Cleaning? On a Saturday?"],["Nie lubię sprzątać.","I don’t like cleaning."]],
 [["– Ja też nie.","– Me neither."],["Ale Burek lubi!","But Burek does!"]],
 [["Burek nie sprząta.","Burek isn’t cleaning."],["Burek je książkę.","Burek is eating a book."],["To książka Zenka!","It’s Zenek’s book!"]],
 [["– Moja książka! Moja ulubiona książka!","– My book! My favorite book!"]],
 [["– Przepraszam! – mówi Ola. – Burek lubi książki.","– Sorry! – says Ola. – Burek likes books."],["Nie wiem, dlaczego.","I don’t know why."]],
 [["Burek patrzy na Zenka.","Burek looks at Zenek."]],
 [["– Hau! Hau!","– Woof! Woof!"]],
 [["– Co on mówi? – pyta Zenek.","– What is he saying? – asks Zenek."]],
 [["– Mówi: „Ja też lubię książki!”","– He says: “I like books too!”"]],
 [["Potem Zenek, Ola i Burek grają w szachy.","Then Zenek, Ola and Burek play chess."],["Burek nie gra.","Burek doesn’t play."],["Burek je pionka Oli.","Burek eats one of Ola’s pawns."]],
 [["Ile pionków ma teraz Ola?","How many pawns does Ola have now?"],["Siedem.","Seven."]],
 [["Takie jest życie.","That’s life."]]
],
"words":[
 ["sobota · w sobotę","Saturday · on Saturday"],
 ["idzie do Oli","is going to Ola’s (do + a person = to their place)"],
 ["z Olą","with Ola"],
 ["ma na imię Burek","his name is Burek (a classic Polish dog name)"],
 ["je","eats"],
 ["Zenka","Zenek’s; also Zenek after na"],
 ["dlaczego","why"],
 ["hau hau","woof woof"],
 ["potem","then, afterwards"],
 ["grają","they play"],
 ["pionek · pionka","a pawn (chess)"],
 ["pionka Oli","Ola’s pawn"],
 ["ile pionków","how many pawns"],
 ["teraz","now"]
],
"check":[
 ["Zenek lubi sprzątać.",false,"Zenek nie lubi sprzątać."],
 ["Ola ma psa.",true,"Ola ma psa. Ma na imię Burek."],
 ["Burek ma dwa lata.",false,"Burek ma rok."],
 ["Burek gra w szachy.",false,"Burek nie gra. Burek je pionka Oli."]
]}
},
{
"id":"l4","n":4,"date":"1.12.2026","title":"Dni tygodnia i kolory","en":"Days of the week and colors",
"intro":"New this time: the days of the week, colors, saying what you do on each day, and more everyday phrases. Phrases you already have from lesson 1 aren’t repeated here. Where the notes had a slip, the standard form is shown with a note.",
"groups":[
{"pl":"Dni tygodnia","en":"Days of the week","items":[
 ["Dni tygodnia","Days of the week","dnee tih-GOD-nyah","Polish doesn’t capitalize the days, just like Spanish: poniedziałek, not Poniedziałek.",[["Siedem dni tygodnia.","Seven days of the week."]]],
 ["Poniedziałek","Monday","poh-nyeh-JAH-wek","Your tutor’s color for it: żółty (yellow).",[["Dziś jest poniedziałek.","Today is Monday."],["W poniedziałek idę do pracy.","On Monday I go to work."]]],
 ["Wtorek","Tuesday","FTOH-rek","Your tutor’s color: zielony (green). On Tuesday = we wtorek.",[["We wtorek idę na siłownię.","On Tuesday I go to the gym."]]],
 ["Środa","Wednesday","SHROH-dah","Your tutor’s color: czerwony (red). On Wednesday = w środę.",[["W środę mam lekcję.","On Wednesday I have a lesson."]]],
 ["Czwartek","Thursday","CHFAR-tek","Your tutor’s color: niebieski (blue).",[["W czwartek sprzątam.","On Thursday I clean."]]],
 ["Piątek","Friday","PYOHN-tek","Your tutor’s color: brązowy (brown).",[["Dziś jest piątek!","Today is Friday!"],["W piątek idę do domu.","On Friday I go home."]]],
 ["Sobota","Saturday","soh-BOH-tah","Your tutor’s color: czarny (black). On Saturday = w sobotę.",[["W sobotę idę do sklepu.","On Saturday I go to the store."]]],
 ["Niedziela","Sunday","nyeh-JEH-lah","Your tutor’s color: biały (white). On Sunday = w niedzielę.",[["W niedzielę odpoczywam.","On Sunday I rest."]]],
 ["Dziś · dzisiaj","Today","jeesh · JEE-shigh","Both mean “today”; dziś is just shorter.",[["Dziś jest środa.","Today is Wednesday."]]],
 ["Jutro","Tomorrow","YOO-troh","",[["Jutro jest sobota!","Tomorrow is Saturday!"],["Do jutra!","See you tomorrow!"]]],
 ["Jaki jest dziś dzień?","What day is it today?","YAH-kee yest jeesh jyen","Answer: Dziś jest…",[["– Jaki jest dziś dzień? – Dziś jest wtorek.","– What day is it today? – Today is Tuesday."]]],
 ["Jaki jest twój ulubiony dzień tygodnia?","What’s your favorite day of the week?","YAH-kee yest tfooy oo-loo-BYOH-nih jyen tih-GOD-nyah","Answer: Mój ulubiony dzień to… Your notes also have “mój ulubiony dzień tygodnia to jutro” (my favorite day is tomorrow): correct, and a good joke.",[["– Jaki jest twój ulubiony dzień tygodnia? – Mój ulubiony dzień to sobota.","– What’s your favorite day of the week? – My favorite day is Saturday."]]],
 ["Które dni to weekend?","Which days are the weekend?","KTOO-reh dnee toh WEE-kend","Answer: Weekend to … i …",[["– Które dni to weekend? – Weekend to sobota i niedziela.","– Which days are the weekend? – The weekend is Saturday and Sunday."]]]
]},
{"pl":"Co robię w tygodniu","en":"What I do each day","items":[
 ["W poniedziałek gotuję","On Monday I cook","fpoh-nyeh-JAH-wek goh-TOO-yeh","After w, some days change their ending: w poniedziałek, we wtorek, w środę, w czwartek, w piątek, w sobotę, w niedzielę. gotować = to cook.",[["W poniedziałek gotuję zupę.","On Monday I make soup."]]],
 ["We wtorek pracuję","On Tuesday I work","veh FTOH-rek prah-TSOO-yeh","It’s we before wtorek, because w + w is hard to say.",[["We wtorek pracuję cały dzień.","On Tuesday I work all day."]]],
 ["W środę śpię","On Wednesday I sleep","fSHROH-deh shpyeh","spać = to sleep; śpię = I sleep.",[["W środę śpię do dziewiątej.","On Wednesday I sleep until nine."]]],
 ["W czwartek sprzątam","On Thursday I clean","fCHFAR-tek SPSHOHN-tahm","",[["W czwartek sprzątam dom.","On Thursday I clean the house."]]],
 ["W piątek spaceruję","On Friday I go for a walk","fPYOHN-tek spah-tseh-ROO-yeh","spacerować = to walk for fun, to stroll.",[["W piątek spaceruję po parku.","On Friday I walk in the park."]]],
 ["W sobotę jeżdżę na rowerze","On Saturday I ride my bike","fsoh-BOH-teh YEZH-jeh nah roh-VEH-zheh","jeżdżę na rowerze is for riding as a habit or for fun; jadę rowerem (lesson 2) is for going somewhere by bike right now.",[["W sobotę jeżdżę na rowerze w parku.","On Saturday I ride my bike in the park."]]],
 ["W niedzielę odpoczywam","On Sunday I rest","vnyeh-JEH-leh ot-poh-CHIH-vahm","",[["W niedzielę odpoczywam w domu.","On Sunday I rest at home."]]],
 ["W poniedziałek idę do pracy","On Monday I go to work","fpoh-nyeh-JAH-wek EE-deh doh PRAH-tsih","do pracy = to work; do domu = home.",[["W piątek idę do domu.","On Friday I go home."]]],
 ["Spaceruję po Warszawie","I walk around Warsaw","spah-tseh-ROO-yeh poh var-SHAH-vyeh","Your notes have “idę po ulicach Warszawy”. idę means heading somewhere specific; for wandering around, say spaceruję po Warszawie or chodzę po ulicach Warszawy.",[["W czwartek spaceruję po Warszawie.","On Thursday I walk around Warsaw."]]]
]},
{"pl":"Kolory","en":"Colors","items":[
 ["Kolory","Colors","koh-LOH-rih","A color changes its ending to match its word: -y for masculine, -a for feminine, -e for neuter. Biały ser, biała kawa, białe mleko (white cheese, coffee with milk, white milk).",[["Jaki jest twój ulubiony kolor?","What’s your favorite color?"]]],
 ["Żółty","Yellow","ZHOOW-tih","",[["Banan jest żółty.","The banana is yellow."]]],
 ["Zielony","Green","zhyeh-LOH-nih","",[["Ogórek jest zielony.","The cucumber is green."]]],
 ["Czerwony","Red","cher-VOH-nih","",[["Pomidor jest czerwony.","The tomato is red."]]],
 ["Niebieski","Blue","nyeh-BYES-kee","niebo (sky) is neuter, so the color ends in -e: niebieskie.",[["Niebo jest niebieskie.","The sky is blue."]]],
 ["Brązowy","Brown","brohn-ZOH-vih","czekolada is feminine, so the color ends in -a: brązowa.",[["Czekolada jest brązowa.","Chocolate is brown."]]],
 ["Czarny","Black","CHAR-nih","",[["Telefon jest czarny.","The phone is black."],["Czarna kawa, proszę.","Black coffee, please."]]],
 ["Biały","White","BYAH-wih","",[["Śnieg jest biały.","Snow is white."],["Mleko jest białe.","Milk is white."]]],
 ["Szary","Gray","SHAH-rih","",[["Słoń jest szary.","The elephant is gray."]]],
 ["Bananowe dziecko","Rich kid (literally “banana child”)","bah-nah-NOH-veh JYETS-koh","Slang for a spoiled kid of rich parents. A whole group of them: bananowa młodzież.",[["To bananowe dziecko!","That’s a rich kid!"]]]
]},
{"pl":"Zwroty na co dzień","en":"Everyday phrases","items":[
 ["Dobry wieczór","Good evening","DOH-brih VYEH-choor","Use it instead of dzień dobry once it’s dark.",[["Dobry wieczór! Poproszę piwo.","Good evening! A beer, please."]]],
 ["Do widzenia","Goodbye (polite)","doh vee-DZEH-nyah","Your notes have “dowidzenia”; it’s two words: do widzenia.",[["Dziękuję, do widzenia!","Thank you, goodbye!"]]],
 ["Do zobaczenia","See you","doh zoh-bah-CHEH-nyah","More casual than do widzenia.",[["Do zobaczenia jutro!","See you tomorrow!"],["Do zobaczenia w poniedziałek!","See you on Monday!"]]],
 ["Dziękuję bardzo","Thank you very much","jyen-KOO-yeh BAHR-dzoh","",[["Dziękuję bardzo za lekcję!","Thank you very much for the lesson!"]]],
 ["Nie ma za co","You’re welcome","nyeh mah ZAH-tsoh","Literally “there’s nothing to thank for”. Proszę also works.",[["– Dziękuję bardzo! – Nie ma za co!","– Thank you very much! – You’re welcome!"]]],
 ["Mówię trochę po polsku","I speak a little Polish","MOO-vyeh TROH-heh poh POL-skoo","Your notes have “troche”; it ends in ę: trochę.",[["Przepraszam, mówię trochę po polsku.","Sorry, I speak a little Polish."]]],
 ["Czy mówisz po angielsku?","Do you speak English?","chih MOO-veesh poh ahn-GYEL-skoo","czy marks a yes/no question. To a stranger, be polite: Czy mówi pan po angielsku? (to a man) or Czy mówi pani po angielsku? (to a woman).",[["Przepraszam, czy mówisz po angielsku?","Excuse me, do you speak English?"]]],
 ["Gdzie jest…?","Where is…?","gjeh yest","",[["Gdzie jest sklep?","Where’s the store?"],["Gdzie jest mój telefon?","Where’s my phone?"]]],
 ["Gdzie jest łazienka?","Where is the bathroom?","gjeh yest wah-ZHYEN-kah","łazienka is the bathroom in a home; in cafés and restaurants you’ll also hear toaleta.",[["Przepraszam, gdzie jest łazienka?","Excuse me, where’s the bathroom?"]]],
 ["Ile to kosztuje?","How much is it?","EE-leh toh kosh-TOO-yeh","",[["– Ile to kosztuje? – Dziesięć złotych.","– How much is it? – Ten zlotys."]]],
 ["Smacznego!","Enjoy your meal!","smahch-NEH-goh","The usual reply is nawzajem (you too).",[["– Smacznego! – Dziękuję, nawzajem!","– Enjoy your meal! – Thanks, you too!"]]],
 ["Na zdrowie!","Cheers!","nah ZDROH-vyeh","Literally “to health”. Also what you say after someone sneezes.",[["Sto lat! Na zdrowie!","Happy birthday! Cheers!"]]],
 ["Jeszcze raz","Again / once more","YESH-cheh rahs","",[["Jeszcze raz, proszę.","Once more, please."],["Przeczytaj jeszcze raz.","Read it again."]]],
 ["Wszystko","Everything","FSHIST-koh","",[["Przeczytaj, proszę, wszystko.","Please read everything."],["Wszystko dobrze?","Is everything OK?"]]],
 ["Przeczytaj, proszę, od początku","Please read it from the beginning","psheh-CHIH-tie PROH-sheh ot poh-CHOHNT-koo","od początku = from the beginning.",[["Nie rozumiem. Przeczytaj, proszę, od początku.","I don’t understand. Please read it from the beginning."]]],
 ["Praca domowa","Homework","PRAH-tsah doh-MOH-vah","After mam it becomes pracę domową.",[["Mam pracę domową.","I have homework."],["Praca domowa na wtorek.","Homework for Tuesday."]]],
 ["Nie mam…","I don’t have…","nyeh mahm","After nie mam, the thing changes its ending: mam czas → nie mam czasu.",[["Nie mam czasu.","I don’t have time."],["Nie mam psa.","I don’t have a dog."]]],
 ["Jaki jest twój numer telefonu?","What’s your phone number?","YAH-kee yest tfooy NOO-mer teh-leh-FOH-noo","Means the same as jaki masz numer telefonu? from lesson 2.",[["Przepraszam, jaki jest twój numer telefonu?","Excuse me, what’s your phone number?"]]]
]}
],
"dialogues":[
 {"t":"Jaki jest dziś dzień?","en":"What day is it today?","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Jaki jest dziś dzień?","What day is it today?"],
  [1,"Dziś jest wtorek.","Today is Tuesday."],
  [0,"Jaki jest twój ulubiony dzień tygodnia?","What’s your favorite day of the week?"],
  [1,"Mój ulubiony dzień to sobota. A twój?","My favorite day is Saturday. And yours?"],
  [0,"Piątek! Które dni to weekend?","Friday! Which days are the weekend?"],
  [1,"Weekend to sobota i niedziela.","The weekend is Saturday and Sunday."],
  [0,"Super. Do zobaczenia w sobotę!","Great. See you on Saturday!"]
 ]},
 {"t":"Co robisz w poniedziałek?","en":"What do you do on Monday?","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Co robisz w poniedziałek?","What do you do on Monday?"],
  [1,"W poniedziałek idę do pracy. A ty?","On Monday I go to work. And you?"],
  [0,"W poniedziałek gotuję, a we wtorek idę na siłownię.","On Monday I cook, and on Tuesday I go to the gym."],
  [1,"Ja też! A w niedzielę?","Me too! And on Sunday?"],
  [0,"W niedzielę odpoczywam.","On Sunday I rest."],
  [1,"Ja też. W niedzielę nie sprzątam!","Me too. On Sunday I don’t clean!"]
 ]},
 {"t":"W kawiarni","en":"At the café","fromClass":false,"names":["Kelnerka","Kuba"],"you":1,"lines":[
  [0,"Dobry wieczór!","Good evening!","kelnerka = waitress"],
  [1,"Dobry wieczór! Przepraszam, mówię trochę po polsku. Czy mówi pani po angielsku?","Good evening! Sorry, I speak a little Polish. Do you speak English?","czy mówi pani = do you speak (polite, to a woman)"],
  [0,"Nie, przepraszam.","No, sorry."],
  [1,"Dobrze. Poproszę piwo. Ile to kosztuje?","OK. A beer, please. How much is it?"],
  [0,"Dwanaście złotych.","Twelve zlotys."],
  [1,"Proszę. Gdzie jest łazienka?","Here you go. Where’s the bathroom?"],
  [0,"Tam.","Over there.","tam = there"],
  [1,"Dziękuję bardzo!","Thank you very much!"],
  [0,"Nie ma za co. Na zdrowie!","You’re welcome. Cheers!"]
 ]},
 {"t":"Kolory","en":"Colors","fromClass":true,"names":["Ola","Kuba"],"you":1,"lines":[
  [0,"Jaki jest twój ulubiony kolor?","What’s your favorite color?"],
  [1,"Mój ulubiony kolor to niebieski. A twój?","My favorite color is blue. And yours?"],
  [0,"Żółty. Jak banan!","Yellow. Like a banana!","jak = like"],
  [1,"Banan jest żółty, pomidor jest czerwony…","A banana is yellow, a tomato is red…"],
  [0,"…a słoń jest szary!","…and an elephant is gray!"],
  [1,"A jaki jest twój telefon?","And what’s your phone like?"],
  [0,"Biały. Jak śnieg!","White. Like snow!"]
 ]}
],
"story":{
"t":"Tydzień Zenka","en":"Zenek’s week",
"paras":[
 [["To jest tydzień Zenka.","This is Zenek’s week."],["Zenek lubi kolory.","Zenek likes colors."]],
 [["W poniedziałek Zenek ma żółtą czapkę i je banana.","On Monday Zenek wears a yellow hat and eats a banana."]],
 [["We wtorek idzie na siłownię w zielonych dżinsach.","On Tuesday he goes to the gym in green jeans."]],
 [["W środę podnosi pięć kilogramów i jest czerwony jak pomidor.","On Wednesday he lifts five kilos and turns red as a tomato."]],
 [["W czwartek śpi cały dzień pod niebieskim kocem.","On Thursday he sleeps all day under a blue blanket."]],
 [["W piątek je brązową czekoladę.","On Friday he eats brown chocolate."],["Bez soli.","Without salt."]],
 [["W sobotę Zenek ma nowy czarny telefon.","On Saturday Zenek has a new black phone."],["Dzwoni do Oli.","He calls Ola."]],
 [["– Nowy telefon? Jesteś bananowym dzieckiem? – pyta Ola.","– A new phone? Are you a rich kid? – asks Ola."]],
 [["– Nie! Telefon jest z Żabki.","– No! The phone is from Żabka."],["Kosztuje pięć złotych.","It costs five zlotys."]],
 [["– Co robisz w niedzielę? – pyta Zenek.","– What are you doing on Sunday? – asks Zenek."]],
 [["– W niedzielę odpoczywam.","– On Sunday I rest."],["A ty?","And you?"]],
 [["– Ja też.","– Me too."]],
 [["W niedzielę pada śnieg.","On Sunday it snows."],["Wszystko jest białe: dom, ulica i Zenek.","Everything is white: the house, the street and Zenek."]],
 [["– Gdzie jesteś? – pyta Ola.","– Where are you? – asks Ola."]],
 [["– Tu jestem! Jestem biały jak śnieg!","– Here I am! I’m white as snow!"]],
 [["Takie jest życie.","That’s life."]]
],
"words":[
 ["tydzień Zenka","Zenek’s week"],
 ["ma żółtą czapkę","wears (has) a yellow hat"],
 ["je banana","eats a banana"],
 ["idzie","he goes"],
 ["w zielonych dżinsach","in green jeans"],
 ["jak pomidor","like a tomato"],
 ["śpi","he sleeps"],
 ["pod niebieskim kocem","under a blue blanket"],
 ["bez soli","without salt"],
 ["dzwoni do Oli","he calls Ola"],
 ["jesteś bananowym dzieckiem?","are you a rich kid?"],
 ["z Żabki","from Żabka"],
 ["pada śnieg","it’s snowing"],
 ["tu jestem","here I am"]
],
"check":[
 ["We wtorek Zenek idzie na siłownię.",true,"We wtorek idzie na siłownię w zielonych dżinsach."],
 ["W piątek Zenek je czekoladę z solą.",false,"W piątek je brązową czekoladę. Bez soli."],
 ["Telefon Zenka kosztuje sto złotych.",false,"Kosztuje pięć złotych. Jest z Żabki."],
 ["W niedzielę wszystko jest białe.",true,"W niedzielę pada śnieg."]
]}
}
];
