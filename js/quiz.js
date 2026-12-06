// Fragenpool für das Tagesquiz (Allgemeinwissen)
const QUIZ = [
{
"q": "In welchem Jahr fiel die Berliner Mauer?",
"a": [
"1989",
"1987",
"1991",
"1990"
],
"c": 0,
"k": "Geschichte",
"e": "Am 9. November 1989 wurde die Grenze geöffnet."
},
{
"q": "In welchem Jahr begann der Erste Weltkrieg?",
"a": [
"1912",
"1914",
"1916",
"1918"
],
"c": 1,
"k": "Geschichte",
"e": "Auslöser war das Attentat von Sarajevo im Sommer 1914."
},
{
"q": "Welcher Seefahrer erreichte 1492 im Auftrag Spaniens die Karibik?",
"a": [
"Ferdinand Magellan",
"Vasco da Gama",
"Christoph Kolumbus",
"Hernán Cortés"
],
"c": 2,
"k": "Geschichte",
"e": "Kolumbus landete am 12. Oktober 1492 auf den Bahamas."
},
{
"q": "Welcher Krieg wurde 1648 durch den Westfälischen Frieden beendet?",
"a": [
"Siebenjähriger Krieg",
"Hundertjähriger Krieg",
"Spanischer Erbfolgekrieg",
"Dreißigjähriger Krieg"
],
"c": 3,
"k": "Geschichte",
"e": "Der Friede von Münster und Osnabrück beendete den Dreißigjährigen Krieg."
},
{
"q": "In welchem Jahr begann die Französische Revolution?",
"a": [
"1789",
"1776",
"1799",
"1804"
],
"c": 0,
"k": "Geschichte",
"e": "Am 14. Juli 1789 wurde die Bastille gestürmt."
},
{
"q": "Welches Ereignis wird mit dem Jahr 1517 verbunden?",
"a": [
"Entdeckung Amerikas",
"Luthers Thesen gegen den Ablasshandel",
"Augsburger Religionsfrieden",
"Ende des Dreißigjährigen Krieges"
],
"c": 1,
"k": "Geschichte",
"e": "Martin Luthers Ablassthesen gelten als Beginn der Reformation."
},
{
"q": "Wer war der erste römische Kaiser?",
"a": [
"Julius Caesar",
"Nero",
"Augustus",
"Konstantin"
],
"c": 2,
"k": "Geschichte",
"e": "Augustus begründete 27 v. Chr. den Prinzipat."
},
{
"q": "In welchem Jahr wurde das Deutsche Kaiserreich gegründet?",
"a": [
"1848",
"1866",
"1890",
"1871"
],
"c": 3,
"k": "Geschichte",
"e": "Wilhelm I. wurde am 18. Januar 1871 in Versailles zum Kaiser ausgerufen."
},
{
"q": "In welchem Jahr endete der Zweite Weltkrieg in Europa?",
"a": [
"1945",
"1944",
"1943",
"1946"
],
"c": 0,
"k": "Geschichte",
"e": "Die Wehrmacht kapitulierte im Mai 1945."
},
{
"q": "Welche Hochkultur errichtete Machu Picchu?",
"a": [
"Maya",
"Inka",
"Azteken",
"Olmeken"
],
"c": 1,
"k": "Geschichte",
"e": "Machu Picchu liegt in den peruanischen Anden und stammt aus der Inka-Zeit."
},
{
"q": "In welcher Stadt arbeitete Johannes Gutenberg an seinem Buchdruck mit beweglichen Lettern?",
"a": [
"Köln",
"Nürnberg",
"Mainz",
"Augsburg"
],
"c": 2,
"k": "Geschichte",
"e": "Gutenberg druckte um 1450 in Mainz, u. a. die 42-zeilige Bibel."
},
{
"q": "In welchem Jahr landeten erstmals Menschen auf dem Mond?",
"a": [
"1965",
"1967",
"1972",
"1969"
],
"c": 3,
"k": "Geschichte",
"e": "Apollo 11 landete im Juli 1969."
},
{
"q": "Welches Amt hatte Otto von Bismarck im Deutschen Kaiserreich inne?",
"a": [
"Reichskanzler",
"Kaiser",
"Bundespräsident",
"Kurfürst"
],
"c": 0,
"k": "Geschichte",
"e": "Bismarck war der erste Reichskanzler."
},
{
"q": "In welchem Jahr wurde in England die Magna Carta besiegelt?",
"a": [
"1066",
"1215",
"1415",
"1588"
],
"c": 1,
"k": "Geschichte",
"e": "König Johann Ohneland musste die Urkunde 1215 anerkennen."
},
{
"q": "In welchem Jahr sank die Titanic?",
"a": [
"1905",
"1914",
"1912",
"1921"
],
"c": 2,
"k": "Geschichte",
"e": "Die Titanic sank im April 1912 nach der Kollision mit einem Eisberg."
},
{
"q": "Welche Stadt ist die Hauptstadt Australiens?",
"a": [
"Sydney",
"Melbourne",
"Perth",
"Canberra"
],
"c": 3,
"k": "Geographie",
"e": "Canberra wurde als Kompromiss zwischen Sydney und Melbourne gegründet."
},
{
"q": "Welcher ist der größte Ozean der Erde?",
"a": [
"Pazifischer Ozean",
"Atlantischer Ozean",
"Indischer Ozean",
"Arktischer Ozean"
],
"c": 0,
"k": "Geographie",
"e": "Der Pazifik bedeckt etwa ein Drittel der Erdoberfläche."
},
{
"q": "Wie heißt der höchste Berg Deutschlands?",
"a": [
"Watzmann",
"Zugspitze",
"Feldberg",
"Brocken"
],
"c": 1,
"k": "Geographie",
"e": "Die Zugspitze ist rund 2962 m hoch."
},
{
"q": "Welche Stadt ist die Hauptstadt Kanadas?",
"a": [
"Toronto",
"Montreal",
"Ottawa",
"Vancouver"
],
"c": 2,
"k": "Geographie",
"e": "Ottawa liegt in der Provinz Ontario."
},
{
"q": "Welcher ist der längste Fluss Afrikas?",
"a": [
"Kongo",
"Niger",
"Sambesi",
"Nil"
],
"c": 3,
"k": "Geographie",
"e": "Der Nil ist rund 6650 km lang."
},
{
"q": "Welches Land hat die größte Fläche der Erde?",
"a": [
"Russland",
"Kanada",
"China",
"USA"
],
"c": 0,
"k": "Geographie",
"e": "Russland erstreckt sich über Europa und Asien."
},
{
"q": "Welche Stadt ist die Landeshauptstadt von Baden-Württemberg?",
"a": [
"Karlsruhe",
"Stuttgart",
"Mannheim",
"Freiburg"
],
"c": 1,
"k": "Geographie",
"e": "Stuttgart ist Sitz der Landesregierung."
},
{
"q": "Wie heißt der höchste Berg der Erde über dem Meeresspiegel?",
"a": [
"K2",
"Kangchendzönga",
"Mount Everest",
"Mont Blanc"
],
"c": 2,
"k": "Geographie",
"e": "Der Everest liegt im Himalaya an der Grenze Nepal/China."
},
{
"q": "Welche Stadt ist die Hauptstadt der Schweiz?",
"a": [
"Zürich",
"Genf",
"Basel",
"Bern"
],
"c": 3,
"k": "Geographie",
"e": "Bern ist die Bundesstadt der Schweiz."
},
{
"q": "Welche ist die größte heiße Wüste der Erde?",
"a": [
"Sahara",
"Gobi",
"Kalahari",
"Namib"
],
"c": 0,
"k": "Geographie",
"e": "Die Sahara umfasst etwa 9 Mio. km²."
},
{
"q": "Welcher Kontinent ist der flächenmäßig kleinste?",
"a": [
"Europa",
"Australien (Ozeanien)",
"Antarktis",
"Südamerika"
],
"c": 1,
"k": "Geographie",
"e": "Australien ist der kleinste der sieben Kontinente."
},
{
"q": "Zu welchem Staat gehört Grönland?",
"a": [
"Norwegen",
"Island",
"Dänemark",
"Kanada"
],
"c": 2,
"k": "Geographie",
"e": "Grönland ist ein autonomer Teil des Königreichs Dänemark."
},
{
"q": "Welche Stadt ist die Hauptstadt der Türkei?",
"a": [
"Istanbul",
"Izmir",
"Bursa",
"Ankara"
],
"c": 3,
"k": "Geographie",
"e": "Ankara ist seit 1923 Hauptstadt."
},
{
"q": "Welcher Fluss fließt durch Paris?",
"a": [
"Seine",
"Loire",
"Rhône",
"Garonne"
],
"c": 0,
"k": "Geographie",
"e": "Die Seine mündet bei Le Havre in den Ärmelkanal."
},
{
"q": "Welche Staaten grenzen an den Bodensee?",
"a": [
"Deutschland, Österreich, Liechtenstein",
"Deutschland, Österreich, Schweiz",
"Deutschland, Frankreich, Schweiz",
"Deutschland, Italien, Österreich"
],
"c": 1,
"k": "Geographie",
"e": "Der Bodensee wird von diesen drei Ländern umschlossen."
},
{
"q": "Wie lautet das chemische Symbol für Gold?",
"a": [
"Ag",
"Go",
"Au",
"Gd"
],
"c": 2,
"k": "Naturwissenschaft",
"e": "Au kommt von lateinisch aurum."
},
{
"q": "Wie groß ist die Lichtgeschwindigkeit im Vakuum etwa?",
"a": [
"30.000 km/s",
"3.000.000 km/s",
"150.000 km/s",
"300.000 km/s"
],
"c": 3,
"k": "Naturwissenschaft",
"e": "Genau sind es 299.792,458 km/s."
},
{
"q": "Welches Gas ist der Hauptbestandteil der Erdatmosphäre?",
"a": [
"Stickstoff",
"Sauerstoff",
"Kohlenstoffdioxid",
"Argon"
],
"c": 0,
"k": "Naturwissenschaft",
"e": "Stickstoff macht etwa 78 % der Luft aus."
},
{
"q": "Bei wie viel Grad Celsius siedet Wasser bei Normaldruck?",
"a": [
"90 °C",
"100 °C",
"110 °C",
"120 °C"
],
"c": 1,
"k": "Naturwissenschaft",
"e": "Die Celsius-Skala wurde über Gefrier- und Siedepunkt von Wasser definiert."
},
{
"q": "Welcher Planet ist der Sonne am nächsten?",
"a": [
"Venus",
"Mars",
"Merkur",
"Erde"
],
"c": 2,
"k": "Naturwissenschaft",
"e": "Merkur umrundet die Sonne in nur 88 Tagen."
},
{
"q": "Welche chemische Formel hat Kochsalz?",
"a": [
"KCl",
"NaOH",
"CaCO₃",
"NaCl"
],
"c": 3,
"k": "Naturwissenschaft",
"e": "Kochsalz besteht aus Natrium- und Chlorid-Ionen."
},
{
"q": "Wer entwickelte die Relativitätstheorie?",
"a": [
"Albert Einstein",
"Isaac Newton",
"Niels Bohr",
"Max Planck"
],
"c": 0,
"k": "Naturwissenschaft",
"e": "Einstein veröffentlichte 1905 die spezielle und 1915 die allgemeine Relativitätstheorie."
},
{
"q": "Wie heißt die SI-Einheit der Kraft?",
"a": [
"Joule",
"Newton",
"Pascal",
"Watt"
],
"c": 1,
"k": "Naturwissenschaft",
"e": "1 N = 1 kg·m/s²."
},
{
"q": "Welche Ordnungszahl hat Wasserstoff im Periodensystem?",
"a": [
"2",
"3",
"1",
"8"
],
"c": 2,
"k": "Naturwissenschaft",
"e": "Wasserstoff ist das leichteste Element."
},
{
"q": "Wie viele Chromosomen hat eine normale menschliche Körperzelle?",
"a": [
"23",
"44",
"48",
"46"
],
"c": 3,
"k": "Naturwissenschaft",
"e": "Der Mensch hat 23 Chromosomenpaare."
},
{
"q": "Welches Organ produziert Insulin?",
"a": [
"Bauchspeicheldrüse",
"Leber",
"Niere",
"Milz"
],
"c": 0,
"k": "Naturwissenschaft",
"e": "Insulin wird in den Langerhans-Inseln der Bauchspeicheldrüse gebildet."
},
{
"q": "Welchen pH-Wert hat neutrales Wasser bei 25 °C?",
"a": [
"0",
"7",
"10",
"14"
],
"c": 1,
"k": "Naturwissenschaft",
"e": "Bei pH 7 sind H⁺- und OH⁻-Konzentration gleich."
},
{
"q": "Welcher ist der größte Planet unseres Sonnensystems?",
"a": [
"Saturn",
"Neptun",
"Jupiter",
"Uranus"
],
"c": 2,
"k": "Naturwissenschaft",
"e": "Jupiter hat mehr als die doppelte Masse aller anderen Planeten zusammen."
},
{
"q": "Welches der folgenden Gase ist ein Edelgas?",
"a": [
"Stickstoff",
"Sauerstoff",
"Chlor",
"Krypton"
],
"c": 3,
"k": "Naturwissenschaft",
"e": "Krypton gehört zur 18. Gruppe des Periodensystems."
},
{
"q": "In welchen Zellorganellen findet die Photosynthese statt?",
"a": [
"Chloroplasten",
"Mitochondrien",
"Ribosomen",
"Zellkern"
],
"c": 0,
"k": "Naturwissenschaft",
"e": "Chloroplasten enthalten den grünen Farbstoff Chlorophyll."
},
{
"q": "Wer erfand den Dieselmotor?",
"a": [
"Nikolaus Otto",
"Rudolf Diesel",
"Carl Benz",
"Gottlieb Daimler"
],
"c": 1,
"k": "Technik",
"e": "Rudolf Diesel meldete 1892 sein Patent an."
},
{
"q": "Wofür steht die Abkürzung CPU?",
"a": [
"Computer Personal Unit",
"Central Program Utility",
"Central Processing Unit",
"Core Power Unit"
],
"c": 2,
"k": "Technik",
"e": "Die CPU ist der Hauptprozessor eines Computers."
},
{
"q": "Wie lautet die SI-Einheit des elektrischen Widerstands?",
"a": [
"Volt",
"Ampere",
"Watt",
"Ohm"
],
"c": 3,
"k": "Technik",
"e": "Sie ist nach Georg Simon Ohm benannt."
},
{
"q": "Wie lautet das Ohmsche Gesetz?",
"a": [
"U = R · I",
"U = R / I",
"U = I / R",
"U = R + I"
],
"c": 0,
"k": "Technik",
"e": "Spannung ist Widerstand mal Stromstärke."
},
{
"q": "Wie viele Bit hat ein Byte?",
"a": [
"4",
"8",
"16",
"10"
],
"c": 1,
"k": "Technik",
"e": "Ein Byte besteht aus 8 Bit."
},
{
"q": "Welche Dezimalzahl entspricht der Binärzahl 1010?",
"a": [
"8",
"12",
"10",
"5"
],
"c": 2,
"k": "Technik",
"e": "1·8 + 0·4 + 1·2 + 0·1 = 10."
},
{
"q": "Welches Metall ist der Hauptbestandteil von Stahl?",
"a": [
"Aluminium",
"Kupfer",
"Nickel",
"Eisen"
],
"c": 3,
"k": "Technik",
"e": "Stahl ist eine Eisen-Kohlenstoff-Legierung."
},
{
"q": "Wer entwickelte das World Wide Web?",
"a": [
"Tim Berners-Lee",
"Vint Cerf",
"Bill Gates",
"Steve Jobs"
],
"c": 0,
"k": "Technik",
"e": "Berners-Lee schlug es 1989 am CERN vor."
},
{
"q": "Welche SI-Einheit hat die Leistung?",
"a": [
"Joule",
"Watt",
"Newton",
"Pascal"
],
"c": 1,
"k": "Technik",
"e": "1 W = 1 J/s."
},
{
"q": "Wie lautet die Reihenfolge der Takte beim Viertakt-Ottomotor?",
"a": [
"Verdichten, Ansaugen, Arbeiten, Ausstoßen",
"Ansaugen, Arbeiten, Verdichten, Ausstoßen",
"Ansaugen, Verdichten, Arbeiten, Ausstoßen",
"Arbeiten, Ansaugen, Ausstoßen, Verdichten"
],
"c": 2,
"k": "Technik",
"e": "Erst nach dem Verdichten zündet das Gemisch und leistet Arbeit."
},
{
"q": "Welches Element ist der wichtigste Grundstoff für Computerchips?",
"a": [
"Eisen",
"Kupfer",
"Aluminium",
"Silizium"
],
"c": 3,
"k": "Technik",
"e": "Silizium ist der klassische Halbleiter der Mikroelektronik."
},
{
"q": "Wofür steht die Abkürzung LED?",
"a": [
"Light Emitting Diode",
"Low Energy Display",
"Linear Electric Device",
"Light Electron Drive"
],
"c": 0,
"k": "Technik",
"e": "LEDs sind Halbleiterdioden, die Licht abstrahlen."
},
{
"q": "Welche Nennspannung hat eine normale Haushaltssteckdose in Deutschland?",
"a": [
"110 V",
"230 V",
"12 V",
"48 V"
],
"c": 1,
"k": "Technik",
"e": "Die Nennspannung im europäischen Netz beträgt 230 V bei 50 Hz."
},
{
"q": "Welche SI-Einheit hat die Frequenz?",
"a": [
"Dezibel",
"Joule",
"Hertz",
"Tesla"
],
"c": 2,
"k": "Technik",
"e": "1 Hz = 1 Schwingung pro Sekunde."
},
{
"q": "In welchem Jahr wurde der Eiffelturm fertiggestellt?",
"a": [
"1869",
"1900",
"1912",
"1889"
],
"c": 3,
"k": "Technik",
"e": "Er entstand zur Weltausstellung 1889."
},
{
"q": "Wer malte die Mona Lisa?",
"a": [
"Leonardo da Vinci",
"Michelangelo",
"Raffael",
"Sandro Botticelli"
],
"c": 0,
"k": "Kunst & Literatur",
"e": "Das Gemälde hängt im Louvre in Paris."
},
{
"q": "Wer schrieb das Drama „Faust“?",
"a": [
"Friedrich Schiller",
"Johann Wolfgang von Goethe",
"Gotthold Ephraim Lessing",
"Heinrich Heine"
],
"c": 1,
"k": "Kunst & Literatur",
"e": "Goethe arbeitete jahrzehntelang an Faust I und II."
},
{
"q": "Wer schrieb „Romeo und Julia“?",
"a": [
"Christopher Marlowe",
"Charles Dickens",
"William Shakespeare",
"Molière"
],
"c": 2,
"k": "Kunst & Literatur",
"e": "Das Stück spielt in Verona."
},
{
"q": "Wer malte „Die Sternennacht“?",
"a": [
"Claude Monet",
"Edvard Munch",
"Paul Gauguin",
"Vincent van Gogh"
],
"c": 3,
"k": "Kunst & Literatur",
"e": "Van Gogh malte sie 1889 in Saint-Rémy."
},
{
"q": "Wer schuf das Gemälde „Der Schrei“?",
"a": [
"Edvard Munch",
"Gustav Klimt",
"Salvador Dalí",
"Wassily Kandinsky"
],
"c": 0,
"k": "Kunst & Literatur",
"e": "Munch ist der bekannteste norwegische Maler."
},
{
"q": "Wer schrieb die „Harry Potter“-Romane?",
"a": [
"Suzanne Collins",
"J. K. Rowling",
"Astrid Lindgren",
"Cornelia Funke"
],
"c": 1,
"k": "Kunst & Literatur",
"e": "Der erste Band erschien 1997."
},
{
"q": "Von wem stammt die Erzählung „Die Verwandlung“?",
"a": [
"Thomas Mann",
"Hermann Hesse",
"Franz Kafka",
"Bertolt Brecht"
],
"c": 2,
"k": "Kunst & Literatur",
"e": "Gregor Samsa erwacht darin als Ungeziefer."
},
{
"q": "Wer malte das Deckenfresko der Sixtinischen Kapelle?",
"a": [
"Raffael",
"Leonardo da Vinci",
"Donatello",
"Michelangelo"
],
"c": 3,
"k": "Kunst & Literatur",
"e": "Es entstand 1508–1512 im Vatikan."
},
{
"q": "Wer schrieb „Der Herr der Ringe“?",
"a": [
"J. R. R. Tolkien",
"C. S. Lewis",
"Terry Pratchett",
"Michael Ende"
],
"c": 0,
"k": "Kunst & Literatur",
"e": "Der Roman erschien 1954/55."
},
{
"q": "Von wem stammt die „Dreigroschenoper“ (Text)?",
"a": [
"Friedrich Dürrenmatt",
"Bertolt Brecht",
"Heinrich Böll",
"Max Frisch"
],
"c": 1,
"k": "Kunst & Literatur",
"e": "Die Musik dazu schrieb Kurt Weill."
},
{
"q": "Wer schrieb das Schauspiel „Wilhelm Tell“?",
"a": [
"Johann Wolfgang von Goethe",
"Heinrich von Kleist",
"Friedrich Schiller",
"Theodor Fontane"
],
"c": 2,
"k": "Kunst & Literatur",
"e": "Es wurde 1804 uraufgeführt."
},
{
"q": "Welcher Kunstrichtung wird Claude Monet zugerechnet?",
"a": [
"Expressionismus",
"Barock",
"Kubismus",
"Impressionismus"
],
"c": 3,
"k": "Kunst & Literatur",
"e": "Der Name stammt von seinem Bild „Impression, soleil levant“."
},
{
"q": "Wer malte „Guernica“?",
"a": [
"Pablo Picasso",
"Salvador Dalí",
"Joan Miró",
"Francisco de Goya"
],
"c": 0,
"k": "Kunst & Literatur",
"e": "Das Bild entstand 1937 nach der Bombardierung der Stadt Guernica."
},
{
"q": "Wer schrieb den Roman „Der Zauberberg“?",
"a": [
"Hermann Hesse",
"Thomas Mann",
"Franz Kafka",
"Theodor Fontane"
],
"c": 1,
"k": "Kunst & Literatur",
"e": "Der Roman spielt in einem Sanatorium in Davos."
},
{
"q": "Welche Brüder sammelten Märchen wie „Rotkäppchen“ und „Hänsel und Gretel“?",
"a": [
"Alexander und Wilhelm von Humboldt",
"August und Friedrich Schlegel",
"Jacob und Wilhelm Grimm",
"Heinrich und Thomas Mann"
],
"c": 2,
"k": "Kunst & Literatur",
"e": "Die Kinder- und Hausmärchen erschienen ab 1812."
},
{
"q": "Wie viele Spieler hat eine Fußballmannschaft gleichzeitig auf dem Feld?",
"a": [
"10",
"9",
"12",
"11"
],
"c": 3,
"k": "Sport",
"e": "Dazu zählt der Torwart."
},
{
"q": "Wo fanden die antiken Olympischen Spiele statt?",
"a": [
"Olympia",
"Athen",
"Delphi",
"Sparta"
],
"c": 0,
"k": "Sport",
"e": "Olympia liegt auf der Peloponnes."
},
{
"q": "Wie lang ist ein Marathonlauf?",
"a": [
"40,000 km",
"42,195 km",
"41,195 km",
"44,195 km"
],
"c": 1,
"k": "Sport",
"e": "Die Distanz wurde bei Olympia 1908 in London festgelegt."
},
{
"q": "Gegen wen gewann Deutschland 1954 das WM-Finale („Wunder von Bern“)?",
"a": [
"Brasilien",
"Österreich",
"Ungarn",
"Argentinien"
],
"c": 2,
"k": "Sport",
"e": "Das Finale endete 3:2."
},
{
"q": "Auf welchem Belag wird das Tennisturnier in Wimbledon gespielt?",
"a": [
"Sand",
"Hartplatz",
"Teppich",
"Rasen"
],
"c": 3,
"k": "Sport",
"e": "Wimbledon ist das älteste Grand-Slam-Turnier."
},
{
"q": "Welche Farbe hat das Trikot des Gesamtführenden der Tour de France?",
"a": [
"Gelb",
"Grün",
"Rot",
"Weiß"
],
"c": 0,
"k": "Sport",
"e": "Das Gelbe Trikot gibt es seit 1919."
},
{
"q": "Wie viele Spieler hat ein Basketballteam gleichzeitig auf dem Feld?",
"a": [
"6",
"5",
"7",
"11"
],
"c": 1,
"k": "Sport",
"e": "Jedes Team spielt mit fünf Spielern."
},
{
"q": "Wie viele Ringe zeigt die olympische Flagge?",
"a": [
"4",
"6",
"5",
"7"
],
"c": 2,
"k": "Sport",
"e": "Die Ringe stehen für die fünf Kontinente."
},
{
"q": "Wo fanden die Olympischen Sommerspiele 2016 statt?",
"a": [
"London",
"Tokio",
"Peking",
"Rio de Janeiro"
],
"c": 3,
"k": "Sport",
"e": "Es waren die ersten Spiele in Südamerika."
},
{
"q": "Wie viele Spieler hat ein Volleyballteam gleichzeitig auf dem Feld?",
"a": [
"6",
"5",
"7",
"8"
],
"c": 0,
"k": "Sport",
"e": "Pro Seite stehen sechs Spieler im Feld."
},
{
"q": "Wer wurde 1990 Fußball-Weltmeister (Männer)?",
"a": [
"Argentinien",
"Westdeutschland",
"Italien",
"Brasilien"
],
"c": 1,
"k": "Sport",
"e": "Das Finale in Rom endete 1:0 gegen Argentinien."
},
{
"q": "Wie viele Goldmedaillen gewann Jesse Owens bei den Olympischen Spielen 1936?",
"a": [
"3",
"5",
"4",
"2"
],
"c": 2,
"k": "Sport",
"e": "Er siegte über 100 m, 200 m, Weitsprung und mit der 4×100-m-Staffel."
},
{
"q": "In welcher Stadt fanden die ersten Olympischen Spiele der Neuzeit statt (1896)?",
"a": [
"Paris",
"London",
"Olympia",
"Athen"
],
"c": 3,
"k": "Sport",
"e": "Die Wiederbelebung geht auf Pierre de Coubertin zurück."
},
{
"q": "Wie zieht die Schachfigur Läufer?",
"a": [
"Diagonal",
"Geradlinig",
"L-förmig",
"Nur ein Feld"
],
"c": 0,
"k": "Sport",
"e": "Ein Läufer bleibt immer auf Feldern einer Farbe."
},
{
"q": "Wie viele Spieler hat eine Handballmannschaft gleichzeitig auf dem Feld?",
"a": [
"6",
"7",
"11",
"8"
],
"c": 1,
"k": "Sport",
"e": "Dazu zählt der Torwart."
},
{
"q": "Welche Sprache hat weltweit die meisten Muttersprachler?",
"a": [
"Englisch",
"Spanisch",
"Mandarin-Chinesisch",
"Hindi"
],
"c": 2,
"k": "Sprache",
"e": "Mandarin wird von rund 900 Mio. Menschen als Muttersprache gesprochen."
},
{
"q": "Was bedeutet das Wort „Fernweh“?",
"a": [
"Angst vor Reisen",
"Heimweh",
"Schmerzen in den Beinen",
"Sehnsucht nach der Ferne"
],
"c": 3,
"k": "Sprache",
"e": "Fernweh ist das Gegenstück zu Heimweh."
},
{
"q": "Welche Frage stellt man zum Genitiv?",
"a": [
"Wessen?",
"Wem?",
"Wen?",
"Wer?"
],
"c": 0,
"k": "Sprache",
"e": "Beispiel: das Auto meines Vaters."
},
{
"q": "Was bedeutet das lateinische „carpe diem“?",
"a": [
"Ich denke, also bin ich",
"Nutze den Tag",
"Es lebe der König",
"Der Würfel ist gefallen"
],
"c": 1,
"k": "Sprache",
"e": "Das Zitat stammt vom römischen Dichter Horaz."
},
{
"q": "Was bedeutet die Redewendung „den Nagel auf den Kopf treffen“?",
"a": [
"Jemanden verletzen",
"Sehr ungeschickt sein",
"Etwas genau richtig benennen",
"Etwas reparieren"
],
"c": 2,
"k": "Sprache",
"e": "Sie meint eine treffende Aussage."
},
{
"q": "Was bedeutet die Redewendung „Tomaten auf den Augen haben“?",
"a": [
"Sehr müde sein",
"Schlecht gelaunt sein",
"Gut sehen können",
"Etwas Offensichtliches nicht sehen"
],
"c": 3,
"k": "Sprache",
"e": "Man übersieht etwas, das eigentlich klar erkennbar ist."
},
{
"q": "Welche Sprache spricht man in Brasilien als Landessprache?",
"a": [
"Portugiesisch",
"Spanisch",
"Englisch",
"Französisch"
],
"c": 0,
"k": "Sprache",
"e": "Brasilien war bis 1822 portugiesische Kolonie."
},
{
"q": "Was bedeutet „Veni, vidi, vici“?",
"a": [
"Wir kamen, wir sahen, wir fürchteten",
"Ich kam, sah und siegte",
"Ich lebte, liebte, lachte",
"Komm, sieh und bleib"
],
"c": 1,
"k": "Sprache",
"e": "Der Satz wird Julius Caesar zugeschrieben."
},
{
"q": "Welcher Wortart gehört „obwohl“ an?",
"a": [
"Präposition",
"Adverb",
"Konjunktion",
"Adjektiv"
],
"c": 2,
"k": "Sprache",
"e": "„Obwohl“ leitet einen Nebensatz ein."
},
{
"q": "Was ist ein Palindrom?",
"a": [
"Ein Wort mit mehreren Bedeutungen",
"Ein Wort mit gleicher Bedeutung wie ein anderes",
"Ein Wort mit entgegengesetzter Bedeutung",
"Ein Wort, das vorwärts wie rückwärts gleich gelesen wird"
],
"c": 3,
"k": "Sprache",
"e": "Beispiele sind „Anna“ und „Rentner“."
},
{
"q": "Wie viele Amtssprachen hat die Schweiz auf Bundesebene?",
"a": [
"4",
"2",
"3",
"5"
],
"c": 0,
"k": "Sprache",
"e": "Deutsch, Französisch, Italienisch und Rätoromanisch."
},
{
"q": "Aus welcher Sprache stammt „Hasta la vista“?",
"a": [
"Portugiesisch",
"Spanisch",
"Italienisch",
"Französisch"
],
"c": 1,
"k": "Sprache",
"e": "Es bedeutet wörtlich „bis zum Wiedersehen“."
},
{
"q": "Was bedeutet die Redewendung „Ich verstehe nur Bahnhof“?",
"a": [
"Ich warte auf den Zug",
"Ich bin sehr müde",
"Ich verstehe gar nichts",
"Ich verstehe alles"
],
"c": 2,
"k": "Sprache",
"e": "Die Redewendung entstand vermutlich im Ersten Weltkrieg."
},
{
"q": "Welche Schrift wird in Russland verwendet?",
"a": [
"Lateinisch",
"Griechisch",
"Arabisch",
"Kyrillisch"
],
"c": 3,
"k": "Sprache",
"e": "Die kyrillische Schrift geht auf das 9. Jahrhundert zurück."
},
{
"q": "Was bedeutet „ad hoc“?",
"a": [
"Für den Augenblick, aus dem Stegreif",
"Für immer",
"Im Nachhinein",
"Vor Gericht"
],
"c": 0,
"k": "Sprache",
"e": "Es stammt aus dem Lateinischen und bedeutet wörtlich „zu diesem“."
},
{
"q": "In welchem Jahr trat das Grundgesetz der Bundesrepublik Deutschland in Kraft?",
"a": [
"1945",
"1949",
"1955",
"1990"
],
"c": 1,
"k": "Politik & Gesellschaft",
"e": "Es wurde am 23. Mai 1949 verkündet."
},
{
"q": "Wie viele Bundesländer hat Deutschland?",
"a": [
"15",
"14",
"16",
"17"
],
"c": 2,
"k": "Politik & Gesellschaft",
"e": "Dazu zählen die Stadtstaaten Berlin, Hamburg und Bremen."
},
{
"q": "In welcher Stadt hat die Europäische Kommission ihren Sitz?",
"a": [
"Straßburg",
"Luxemburg",
"Den Haag",
"Brüssel"
],
"c": 3,
"k": "Politik & Gesellschaft",
"e": "Brüssel ist auch Sitz des Europäischen Rates."
},
{
"q": "Wie lautet Artikel 1 Absatz 1 des Grundgesetzes?",
"a": [
"Die Würde des Menschen ist unantastbar.",
"Alle Menschen sind frei geboren.",
"Das Volk ist der Souverän.",
"Jeder hat das Recht auf Arbeit."
],
"c": 0,
"k": "Politik & Gesellschaft",
"e": "Der Satz steht am Anfang der Grundrechte."
},
{
"q": "Welche drei Gewalten gibt es in der klassischen Gewaltenteilung?",
"a": [
"Legislative, Monarchie, Judikative",
"Legislative, Exekutive, Judikative",
"Exekutive, Opposition, Judikative",
"Legislative, Exekutive, Medien"
],
"c": 1,
"k": "Politik & Gesellschaft",
"e": "Die Idee stammt von Montesquieu."
},
{
"q": "Wo befindet sich der Hauptsitz der Vereinten Nationen?",
"a": [
"Genf",
"Wien",
"New York",
"Brüssel"
],
"c": 2,
"k": "Politik & Gesellschaft",
"e": "Das UN-Hauptquartier liegt in Manhattan."
},
{
"q": "In welchem Jahr wurden die Vereinten Nationen gegründet?",
"a": [
"1919",
"1948",
"1957",
"1945"
],
"c": 3,
"k": "Politik & Gesellschaft",
"e": "Die UN-Charta trat im Oktober 1945 in Kraft."
},
{
"q": "Mit welchen Verträgen wurde 1957 die EWG gegründet?",
"a": [
"Römische Verträge",
"Vertrag von Maastricht",
"Vertrag von Lissabon",
"Pariser Verträge"
],
"c": 0,
"k": "Politik & Gesellschaft",
"e": "Sie traten 1958 in Kraft."
},
{
"q": "Wer wählt in Deutschland den Bundeskanzler?",
"a": [
"Das Volk direkt",
"Der Bundestag",
"Der Bundesrat",
"Die Bundesversammlung"
],
"c": 1,
"k": "Politik & Gesellschaft",
"e": "Der Bundespräsident schlägt vor, der Bundestag wählt."
},
{
"q": "In welcher Stadt hat das Bundesverfassungsgericht seinen Sitz?",
"a": [
"Berlin",
"Leipzig",
"Karlsruhe",
"Kassel"
],
"c": 2,
"k": "Politik & Gesellschaft",
"e": "Karlsruhe gilt als Stadt des Rechts."
},
{
"q": "Wie nennt man eine Staatsform ohne Monarchen, in der das Staatsoberhaupt gewählt wird?",
"a": [
"Monarchie",
"Oligarchie",
"Theokratie",
"Republik"
],
"c": 3,
"k": "Politik & Gesellschaft",
"e": "Deutschland ist eine Republik."
},
{
"q": "Welche Stadt war von 1949 bis 1990 Hauptstadt der Bundesrepublik Deutschland?",
"a": [
"Bonn",
"Frankfurt",
"Köln",
"Berlin"
],
"c": 0,
"k": "Politik & Gesellschaft",
"e": "Bonn war zunächst als Provisorium gedacht."
},
{
"q": "In welchem Jahr wurde der Euro als Bargeld eingeführt?",
"a": [
"1999",
"2002",
"2000",
"2004"
],
"c": 1,
"k": "Politik & Gesellschaft",
"e": "Zuvor gab es ihn ab 1999 nur als Buchgeld."
},
{
"q": "Wer führte in Deutschland die Sozialversicherung ein?",
"a": [
"Willy Brandt",
"Konrad Adenauer",
"Otto von Bismarck",
"Gustav Stresemann"
],
"c": 2,
"k": "Politik & Gesellschaft",
"e": "Kranken-, Unfall- und Rentenversicherung entstanden in den 1880er Jahren."
},
{
"q": "In welchem Jahr verabschiedete die UN die Allgemeine Erklärung der Menschenrechte?",
"a": [
"1945",
"1957",
"1989",
"1948"
],
"c": 3,
"k": "Politik & Gesellschaft",
"e": "Sie wurde am 10. Dezember 1948 beschlossen."
},
{
"q": "Wer komponierte die 9. Sinfonie mit der „Ode an die Freude“?",
"a": [
"Ludwig van Beethoven",
"Wolfgang Amadeus Mozart",
"Johann Sebastian Bach",
"Johannes Brahms"
],
"c": 0,
"k": "Musik",
"e": "Die Uraufführung fand 1824 in Wien statt."
},
{
"q": "Von wem stammt die Oper „Die Zauberflöte“?",
"a": [
"Joseph Haydn",
"Wolfgang Amadeus Mozart",
"Richard Wagner",
"Giuseppe Verdi"
],
"c": 1,
"k": "Musik",
"e": "Sie wurde 1791 uraufgeführt."
},
{
"q": "Wie viele Tasten hat ein modernes Standardklavier?",
"a": [
"76",
"92",
"88",
"66"
],
"c": 2,
"k": "Musik",
"e": "Es hat 52 weiße und 36 schwarze Tasten."
},
{
"q": "Von wem stammt „Die vier Jahreszeiten“?",
"a": [
"Johann Sebastian Bach",
"Georg Friedrich Händel",
"Arcangelo Corelli",
"Antonio Vivaldi"
],
"c": 3,
"k": "Musik",
"e": "Es sind vier Violinkonzerte des Barock."
},
{
"q": "Aus welcher Stadt stammen die Beatles?",
"a": [
"Liverpool",
"London",
"Manchester",
"Birmingham"
],
"c": 0,
"k": "Musik",
"e": "Die Band wurde um 1960 in Liverpool gegründet."
},
{
"q": "Wie viele Saiten hat eine Violine?",
"a": [
"5",
"4",
"6",
"3"
],
"c": 1,
"k": "Musik",
"e": "Sie sind in Quinten gestimmt: G, D, A, E."
},
{
"q": "Wie viele Saiten hat eine klassische Standardgitarre?",
"a": [
"4",
"5",
"6",
"7"
],
"c": 2,
"k": "Musik",
"e": "Üblich gestimmt: E, A, D, G, H, e."
},
{
"q": "Wer komponierte „Der Ring des Nibelungen“?",
"a": [
"Giuseppe Verdi",
"Richard Strauss",
"Johannes Brahms",
"Richard Wagner"
],
"c": 3,
"k": "Musik",
"e": "Der Zyklus umfasst vier Opern."
},
{
"q": "In welcher Stadt wurde Mozart geboren?",
"a": [
"Salzburg",
"Wien",
"Linz",
"Graz"
],
"c": 0,
"k": "Musik",
"e": "Er wurde 1756 in Salzburg geboren."
},
{
"q": "Zu welcher Instrumentenfamilie gehört die Trompete?",
"a": [
"Holzblasinstrumente",
"Blechblasinstrumente",
"Streichinstrumente",
"Schlaginstrumente"
],
"c": 1,
"k": "Musik",
"e": "Der Ton entsteht durch schwingende Lippen im Mundstück."
},
{
"q": "In welchem Takt wird typischerweise ein Walzer gespielt?",
"a": [
"4/4",
"2/4",
"3/4",
"6/8"
],
"c": 2,
"k": "Musik",
"e": "Der Walzer ist ein Dreivierteltakt-Tanz."
},
{
"q": "Wie viele verschiedene Töne hat eine diatonische Dur-Tonleiter pro Oktave?",
"a": [
"5",
"8",
"12",
"7"
],
"c": 3,
"k": "Musik",
"e": "Der achte Ton ist die Wiederholung des Grundtons."
},
{
"q": "Wer komponierte die Oper „Carmen“?",
"a": [
"Georges Bizet",
"Giuseppe Verdi",
"Giacomo Puccini",
"Gioachino Rossini"
],
"c": 0,
"k": "Musik",
"e": "Die Oper wurde 1875 uraufgeführt."
},
{
"q": "Was bedeutet die Vortragsbezeichnung „forte“?",
"a": [
"Leise",
"Laut",
"Schnell",
"Langsam"
],
"c": 1,
"k": "Musik",
"e": "Das Gegenteil ist „piano“."
},
{
"q": "Welche Band veröffentlichte „Bohemian Rhapsody“?",
"a": [
"Led Zeppelin",
"Pink Floyd",
"Queen",
"The Who"
],
"c": 2,
"k": "Musik",
"e": "Der Song erschien 1975."
},
{
"q": "Welches ist das größte lebende Landtier?",
"a": [
"Nashorn",
"Flusspferd",
"Giraffe",
"Afrikanischer Elefant"
],
"c": 3,
"k": "Natur & Tiere",
"e": "Der Afrikanische Steppenelefant kann über 6 t wiegen."
},
{
"q": "Welches ist das schnellste Landtier?",
"a": [
"Gepard",
"Löwe",
"Antilope",
"Pferd"
],
"c": 0,
"k": "Natur & Tiere",
"e": "Der Gepard erreicht kurzzeitig rund 100 km/h."
},
{
"q": "Welches der folgenden Tiere ist ein Säugetier?",
"a": [
"Hai",
"Delfin",
"Thunfisch",
"Krokodil"
],
"c": 1,
"k": "Natur & Tiere",
"e": "Delfine atmen Luft und säugen ihre Jungen."
},
{
"q": "Wie viele Beine hat eine Spinne?",
"a": [
"6",
"10",
"8",
"12"
],
"c": 2,
"k": "Natur & Tiere",
"e": "Insekten haben dagegen sechs Beine."
},
{
"q": "Welcher ist der größte lebende Vogel?",
"a": [
"Albatros",
"Kondor",
"Pelikan",
"Strauß"
],
"c": 3,
"k": "Natur & Tiere",
"e": "Der Strauß kann bis zu 2,7 m groß werden."
},
{
"q": "Welches Gas nehmen Pflanzen bei der Photosynthese auf?",
"a": [
"Kohlenstoffdioxid",
"Sauerstoff",
"Stickstoff",
"Wasserstoff"
],
"c": 0,
"k": "Natur & Tiere",
"e": "Sie bilden daraus Zucker und geben Sauerstoff ab."
},
{
"q": "Wie heißt die Larve des Frosches?",
"a": [
"Raupe",
"Kaulquappe",
"Made",
"Puppe"
],
"c": 1,
"k": "Natur & Tiere",
"e": "Kaulquappen atmen zunächst mit Kiemen."
},
{
"q": "Zu welcher Tiergruppe gehören Spinnen?",
"a": [
"Insekten",
"Krebstiere",
"Spinnentiere",
"Weichtiere"
],
"c": 2,
"k": "Natur & Tiere",
"e": "Sie haben zwei Körperabschnitte und acht Beine."
},
{
"q": "Welches ist das größte Tier, das je auf der Erde gelebt hat?",
"a": [
"Pottwal",
"Elefant",
"Walhai",
"Blauwal"
],
"c": 3,
"k": "Natur & Tiere",
"e": "Blauwale werden bis zu 30 m lang."
},
{
"q": "Wie viele Herzen hat ein Oktopus?",
"a": [
"3",
"1",
"2",
"4"
],
"c": 0,
"k": "Natur & Tiere",
"e": "Zwei Kiemenherzen und ein Körperherz."
},
{
"q": "Welcher heimische Nadelbaum wirft im Herbst seine Nadeln ab?",
"a": [
"Fichte",
"Lärche",
"Kiefer",
"Tanne"
],
"c": 1,
"k": "Natur & Tiere",
"e": "Die Lärche ist ein sommergrüner Nadelbaum."
},
{
"q": "Von welchen Blättern ernähren sich Seidenraupen?",
"a": [
"Eiche",
"Birke",
"Maulbeerbaum",
"Weide"
],
"c": 2,
"k": "Natur & Tiere",
"e": "Der Maulbeerbaum ist die Hauptnahrung des Seidenspinners."
},
{
"q": "Welches heimische Säugetier hält Winterschlaf?",
"a": [
"Reh",
"Fuchs",
"Wolf",
"Igel"
],
"c": 3,
"k": "Natur & Tiere",
"e": "Der Igel zehrt im Winter von seinen Fettreserven."
},
{
"q": "Wie nennt man Tiere, die sich ausschließlich von Pflanzen ernähren?",
"a": [
"Herbivoren",
"Karnivoren",
"Omnivoren",
"Insektivoren"
],
"c": 0,
"k": "Natur & Tiere",
"e": "Beispiele sind Kühe und Hasen."
},
{
"q": "Wovon ernährt sich der Koala fast ausschließlich?",
"a": [
"Bambus",
"Eukalyptusblättern",
"Gras",
"Früchten"
],
"c": 1,
"k": "Natur & Tiere",
"e": "Eukalyptus ist nährstoffarm und giftig für viele Tiere."
}
];
