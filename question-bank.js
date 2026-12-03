import {generalExpansion} from './question-expansion.js';
import {varietyChoices,varietyOrders,varietyEstimates} from './variety-question-bank.js';
import {deepChoices,deepOrders,deepEstimates} from './deep-question-bank.js';
import {freshChoices,freshOrders,freshEstimates} from './party-fresh-bank.js';
import {modernChoices,modernOrders,modernEstimates} from './modern-question-bank.js';
import {mysteryQuestions} from './mystery-question-bank.js';
import {visualQuestions} from './visual-question-bank.js';
import {illustrate} from './question-art.js';
const rows=[
['Fácil','Geografía','¿Cuál es la capital de Portugal?','Lisboa','Oporto','Coímbra','Faro'],
['Fácil','Naturaleza','¿Qué animal es un marsupial?','Canguro','Elefante','Delfín','Caballo'],
['Fácil','Cine','¿Qué objeto pierde Cenicienta?','Zapato','Sombrero','Collar','Guante'],
['Fácil','Deporte','¿En qué deporte se usa una canasta?','Baloncesto','Rugby','Golf','Tenis'],
['Fácil','Ciencia','¿Qué estrella ilumina la Tierra?','Sol','Sirio','Vega','Polaris'],
['Fácil','Gastronomía','¿De qué se hace tradicionalmente la tortilla española?','Patata y huevo','Arroz y leche','Pan y queso','Pasta y tomate'],
['Fácil','Geografía','¿En qué continente está la mayor parte del territorio de Egipto?','África','Asia','Europa','Oceanía'],
['Fácil','Música','¿Qué instrumento de cuerda percutida tiene teclas y pedales?','Piano','Violín','Flauta','Trompeta'],
['Fácil','Cultura','¿Cuántos minutos tiene una hora?','60','30','90','100'],
['Fácil','Videojuegos','¿Qué se recoge habitualmente en Sonic?','Anillos','Llaves','Setas','Cartas'],
['Fácil','Naturaleza','¿Qué animal fabrica miel?','Abeja','Hormiga','Mariposa','Escarabajo'],
['Fácil','Geografía','¿En qué ciudad está la Torre Eiffel?','París','Roma','Londres','Berlín'],
['Media','Ciencia','¿Qué elemento químico tiene símbolo Ag?','Plata','Argón','Oro','Aluminio'],
['Media','Historia','¿En qué año cayó el Muro de Berlín?','1989','1987','1991','1993'],
['Media','Geografía','¿Qué país tiene por capital Liubliana?','Eslovenia','Eslovaquia','Croacia','Serbia'],
['Media','Arte','¿Quién pintó Las meninas?','Velázquez','Goya','El Greco','Murillo'],
['Media','Ciencia','¿Qué parte del ojo regula la cantidad de luz que entra?','Iris','Retina','Cristalino','Nervio óptico'],
['Media','Literatura','¿Quién escribió Frankenstein?','Mary Shelley','Jane Austen','Bram Stoker','Emily Brontë'],
['Media','Deporte','¿Cuántos jugadores de balonmano tiene un equipo en pista?','7','5','6','8'],
['Media','Cine','¿Quién dirigió El viaje de Chihiro?','Hayao Miyazaki','Isao Takahata','Makoto Shinkai','Satoshi Kon'],
['Media','Geografía','¿Cuál es la isla más grande del Mediterráneo?','Sicilia','Cerdeña','Chipre','Creta'],
['Media','Música','¿Qué compositor escribió Las cuatro estaciones?','Vivaldi','Bach','Mozart','Haydn'],
['Media','Ciencia','¿Qué unidad mide la resistencia eléctrica?','Ohmio','Vatio','Voltio','Amperio'],
['Media','Historia','¿Qué ciudad romana cercana a Nápoles es famosa por sus moldes de víctimas del Vesubio?','Pompeya','Florencia','Atenas','Cartago'],
['Media','Naturaleza','¿Qué animal pertenece a los cefalópodos?','Sepia','Erizo de mar','Medusa','Estrella de mar'],
['Media','Gastronomía','¿Qué legumbre es la base del hummus tradicional?','Garbanzo','Lenteja','Alubia','Guisante'],
['Media','Cultura','¿Qué idioma oficial se habla en Brasil?','Portugués','Español','Francés','Italiano'],
['Media','Geografía','¿Cuál es la capital de Nueva Zelanda?','Wellington','Auckland','Christchurch','Hamilton'],
['Difícil','Ciencia','¿Qué elemento tiene número atómico 74?','Wolframio','Molibdeno','Tantalio','Renio'],
['Difícil','Historia','¿En qué año se firmó la Paz de Westfalia?','1648','1618','1660','1713'],
['Difícil','Geografía','¿Qué estrecho separa Tasmania de la Australia continental?','Bass','Torres','Cook','Magallanes'],
['Difícil','Arte','¿Quién pintó El matrimonio Arnolfini?','Jan van Eyck','Pieter Bruegel','El Bosco','Hans Holbein'],
['Difícil','Literatura','¿Quién escribió La montaña mágica?','Thomas Mann','Hermann Hesse','Franz Kafka','Stefan Zweig'],
['Difícil','Ciencia','¿Qué partícula media la interacción electromagnética?','Fotón','Gluón','Bosón W','Neutrino'],
['Difícil','Geografía','¿Cuál es la capital de Kirguistán?','Biskek','Dusambé','Taskent','Asjabad'],
['Difícil','Música','¿Quién compuso la ópera Wozzeck?','Alban Berg','Arnold Schönberg','Anton Webern','Richard Strauss'],
['Difícil','Historia','¿Qué emperador romano inauguró el Coliseo en el año 80?','Tito','Vespasiano','Domiciano','Trajano'],
['Difícil','Ciencia','¿Qué vitamina contiene cobalto?','B12','B6','B2','B9'],
['Difícil','Cine','¿Quién dirigió Rashomon?','Akira Kurosawa','Yasujiro Ozu','Kenji Mizoguchi','Mikio Naruse'],
['Difícil','Geografía','¿Qué lago africano contiene la isla de Idjwi?','Kivu','Victoria','Tanganica','Malaui'],
['Difícil','Literatura','¿Quién escribió El hombre sin atributos?','Robert Musil','Joseph Roth','Thomas Mann','Hermann Broch'],
['Difícil','Ciencia','¿Qué unidad del SI mide el flujo magnético?','Weber','Tesla','Henrio','Siemens'],
['Difícil','Historia','¿Qué dinastía gobernaba China cuando Zheng He inició sus viajes?','Ming','Qing','Yuan','Song'],
['Difícil','Naturaleza','¿Qué nombre recibe el grupo de mamíferos que pone huevos?','Monotremas','Marsupiales','Placentarios','Xenartros'],
['Difícil','Arte','¿Qué arquitecto diseñó la Casa de la Cascada?','Frank Lloyd Wright','Le Corbusier','Mies van der Rohe','Walter Gropius'],
['Difícil','Deporte','¿En qué modalidad de esgrima el blanco válido se limita principalmente al tronco?','Florete','Espada','Sable','Todas']
,
["Muy fácil","Naturaleza","¿Qué animal dice miau?","Gato","Perro","Vaca","Pato"],
["Muy fácil","Cultura general","¿Cuántos días tiene una semana?","7","5","8","10"],
["Muy fácil","Ciencia","¿Qué planeta habitamos?","Tierra","Marte","Venus","Saturno"],
["Muy fácil","Gastronomía","¿De qué fruta se hace un zumo de naranja?","Naranja","Pera","Limón","Manzana"],
["Muy fácil","Geografía","¿En qué país está Madrid?","España","Portugal","Italia","Francia"],
["Muy fácil","Deportes","¿Con qué se juega al fútbol?","Balón","Raqueta","Palo","Disco"],
["Muy fácil","Cultura general","¿Cuánto es 2 + 3?","5","4","6","7"],
["Muy fácil","Naturaleza","¿Qué animal tiene una trompa larga?","Elefante","León","Oso","Caballo"],
["Muy fácil","Cine y TV","¿Qué tipo de animal es Mickey Mouse?","Ratón","Gato","Conejo","Perro"],
["Muy fácil","Cultura general","¿Qué día viene después del lunes?","Martes","Jueves","Domingo","Viernes"],
["Muy fácil","Ciencia","¿Qué sustancia bebemos normalmente para hidratarnos?","Agua","Aceite","Vinagre","Jabón"],
["Muy fácil","Geografía","¿En qué país está Roma?","Italia","Alemania","Grecia","Noruega"],
["Muy fácil","Música","¿Con qué parte del cuerpo aplaudimos?","Manos","Ojos","Orejas","Nariz"],
["Muy fácil","Cultura general","¿Cuántas ruedas tiene una bicicleta convencional?","2","1","3","4"],
["Muy fácil","Naturaleza","¿Qué animal da lana?","Oveja","Gallina","Tortuga","Rana"],
["Muy fácil","Videojuegos","¿De qué color suele ser el gorro de Mario?","Rojo","Verde","Azul","Morado"],
["Muy fácil","Ciencia","¿Qué sentido usamos para oler?","Olfato","Vista","Oído","Tacto"],
["Muy fácil","Gastronomía","¿Cuál es un alimento que se suele comer congelado?","Helado","Pan","Arroz","Tostada"],
["Muy fácil","Deportes","¿En qué deporte se nada?","Natación","Tenis","Baloncesto","Golf"],
["Muy fácil","Cultura general","¿Cuántos meses tiene un año?","12","10","7","24"],
["Muy fácil","Naturaleza","¿Cuál de estos animales tiene plumas?","Gorrión","Perro","Serpiente","Gato"],
["Muy fácil","Cine y TV","¿Qué personaje vive en una piña debajo del mar?","Bob Esponja","Shrek","Pikachu","Mickey"],
["Muy fácil","Ciencia","¿De qué color es normalmente la hierba sana?","Verde","Rosa","Negro","Azul"],
["Muy fácil","Geografía","¿Qué océano separa Europa de América del Norte?","Atlántico","Índico","Pacífico","Ártico"],
["Muy fácil","Cultura general","¿Cuántas patas tiene un perro?","4","2","6","8"],
["Muy fácil","Gastronomía","¿De qué animal proceden habitualmente los huevos que compramos?","Gallina","Vaca","Cabra","Cerdo"],
["Muy fácil","Cultura general","¿Qué estación viene después del invierno en España?","Primavera","Otoño","Invierno","Verano"],
["Muy fácil","Ciencia","¿Qué usamos para ver los objetos lejanos en el cielo?","Telescopio","Microscopio","Termómetro","Brújula"],
["Muy fácil","Videojuegos","¿Qué forma tiene normalmente el personaje Pac-Man?","Círculo","Triángulo","Cubo","Estrella"],
["Muy fácil","Naturaleza","¿Qué animal tiene el cuello muy largo?","Jirafa","Erizo","Zorro","Conejo"],
["Muy fácil","Cultura general","¿Cuántos centímetros tiene un metro?","100","10","50","1000"],
["Muy fácil","Deportes","¿En qué deporte se usa una raqueta y una pelota amarilla?","Tenis","Fútbol","Natación","Voleibol"],
["Media","Geografía","¿Qué país tiene por capital Zagreb?","Croacia","Serbia","Hungría","Eslovenia"],
["Media","Ciencia","¿Qué gas es el más abundante en la atmósfera terrestre?","Nitrógeno","Oxígeno","Argón","Helio"],
["Media","Historia","¿En qué año llegó la expedición de Colón al Caribe por primera vez?","1492","1498","1502","1519"],
["Media","Cine y TV","¿Quién dirigió Parque Jurásico de 1993?","Steven Spielberg","James Cameron","Ridley Scott","George Lucas"],
["Media","Deportes","¿En qué país se celebraron los Juegos Olímpicos de verano de 2004?","Grecia","China","Australia","Reino Unido"],
["Media","Literatura","¿Quién escribió La casa de Bernarda Alba?","Federico García Lorca","Antonio Machado","Miguel de Unamuno","Camilo José Cela"],
["Media","Música","¿Cuántas cuerdas tiene un violín convencional?","4","5","6","7"],
["Media","Ciencia","¿Qué órgano produce la insulina?","Páncreas","Hígado","Riñón","Bazo"],
["Media","Gastronomía","¿De qué país es originario el kimchi?","Corea","Japón","Vietnam","Tailandia"],
["Media","Arte","¿Qué pintor creó La noche estrellada?","Vincent van Gogh","Claude Monet","Paul Cézanne","Edgar Degas"],
["Media","Naturaleza","¿Qué nombre recibe la fase acuática juvenil de las ranas?","Renacuajo","Larva de libélula","Ninfa","Pupa"],
["Media","Videojuegos","¿Cómo se llama el protagonista de la saga Metroid?","Samus Aran","Zelda","Lara Croft","Jill Valentine"],
["Difícil","Geografía","¿Cuál es la capital de Bután?","Timbu","Katmandú","Daca","Nom Pen"],
["Difícil","Ciencia","¿Qué elemento tiene el símbolo Sb?","Antimonio","Estaño","Estroncio","Selenio"],
["Difícil","Historia","¿Qué tratado de 1713 puso fin a gran parte de la guerra de Sucesión Española?","Utrecht","Westfalia","Versalles","Tilsit"],
["Difícil","Literatura","¿Quién escribió Pedro Páramo?","Juan Rulfo","Carlos Fuentes","Mario Vargas Llosa","Octavio Paz"],
["Difícil","Arte","¿Quién esculpió El éxtasis de Santa Teresa?","Gian Lorenzo Bernini","Miguel Ángel","Antonio Canova","Donatello"],
["Difícil","Ciencia","¿Qué estructura celular se encarga principalmente de modificar y empaquetar proteínas?","Aparato de Golgi","Mitocondria","Ribosoma","Centríolo"],
["Difícil","Música","¿Quién compuso el ballet La consagración de la primavera?","Igor Stravinski","Serguéi Prokófiev","Piotr Chaikovski","Nikolái Rimski-Kórsakov"],
["Difícil","Cine y TV","¿Quién dirigió Persona de 1966?","Ingmar Bergman","Federico Fellini","Michelangelo Antonioni","Luis Buñuel"],
["Difícil","Geografía","¿Qué estrecho conecta el mar Rojo con el golfo de Adén?","Bab el-Mandeb","Ormuz","Bósforo","Malaca"],
["Difícil","Historia","¿Qué rey inglés selló la Carta Magna en 1215?","Juan sin Tierra","Ricardo Corazón de León","Enrique II","Eduardo I"],
["Difícil","Naturaleza","¿Cómo se llama el proceso por el que los hongos descomponen materia orgánica muerta?","Descomposición saprótrofa","Fotosíntesis","Quimiosíntesis","Fermentación láctica"],
["Difícil","Deportes","¿Qué país ganó la primera Eurocopa masculina de fútbol en 1960?","Unión Soviética","Yugoslavia","España","Francia"],
["Muy difícil","Historia","¿Qué tratado de 1494 repartió zonas de exploración entre Castilla y Portugal?","Tordesillas","Alcaçovas","Utrecht","Zaragoza"],
["Muy difícil","Ciencia","¿Qué enzima sintetiza ARN a partir de una plantilla de ADN?","ARN polimerasa","ADN ligasa","Helicasa","Peptidasa"],
["Muy difícil","Geografía","¿Qué país tiene por capital Ngerulmud?","Palaos","Micronesia","Nauru","Tuvalu"],
["Muy difícil","Literatura","¿Quién escribió la novela El ruido y la furia?","William Faulkner","John Steinbeck","Ernest Hemingway","F. Scott Fitzgerald"],
["Muy difícil","Arte","¿Quién pintó El descendimiento del Museo del Prado?","Rogier van der Weyden","Hans Memling","Jan van Eyck","Alberto Durero"],
["Muy difícil","Música","¿Quién compuso la ópera El castillo de Barbazul?","Béla Bartók","Zoltán Kodály","Leoš Janáček","Igor Stravinski"],
["Muy difícil","Ciencia","¿Qué nombre recibe la unidad del SI de actividad catalítica?","Katal","Becquerel","Gray","Sievert"],
["Muy difícil","Historia","¿Qué emperador bizantino fue derrotado en Manzikert en 1071?","Romano IV Diógenes","Alejo I Comneno","Basilio II","Constantino IX"],
["Muy difícil","Geografía","¿En qué país se encuentra la depresión de Qattara?","Egipto","Libia","Argelia","Sudán"],
["Muy difícil","Ciencia","¿Qué número cuántico determina la orientación espacial de un orbital?","Magnético","Principal","Azimutal","Espín"],
["Muy difícil","Cine y TV","¿Quién dirigió la película Andrei Rublev de 1966?","Andréi Tarkovski","Serguéi Eisenstein","Dziga Vértov","Aleksandr Sokúrov"],
["Muy difícil","Literatura","¿Quién escribió La conciencia de Zeno?","Italo Svevo","Luigi Pirandello","Cesare Pavese","Alberto Moravia"],
["Muy difícil","Historia","¿Qué dinastía gobernaba Persia durante la batalla de Gaugamela?","Aqueménida","Sasánida","Seléucida","Parta"],
["Muy difícil","Naturaleza","¿Qué pigmento transporta oxígeno en la hemolinfa de muchos moluscos?","Hemocianina","Hemoglobina","Mioglobina","Clorocruorina"],
["Muy difícil","Geografía","¿Qué río atraviesa la ciudad de Ulaanbaatar?","Tuul","Selenge","Orjón","Kerulen"],
["Muy difícil","Arte","¿Qué arquitecto diseñó la iglesia de San Carlo alle Quattro Fontane en Roma?","Francesco Borromini","Gian Lorenzo Bernini","Andrea Palladio","Carlo Maderno"],
["Muy difícil","Ciencia","¿Qué elemento químico lleva el símbolo Re?","Renio","Rubidio","Rodio","Rutenio"],
["Muy difícil","Historia","¿Qué conferencia de 1884-1885 estableció reglas para la colonización europea de África?","Berlín","Algeciras","Viena","Bruselas"],
["Muy difícil","Música","¿Qué compositor escribió el Cuarteto para el fin de los tiempos?","Olivier Messiaen","Pierre Boulez","Maurice Ravel","Claude Debussy"],
["Muy difícil","Literatura","¿Quién escribió el poema épico Orlando furioso?","Ludovico Ariosto","Torquato Tasso","Dante Alighieri","Giovanni Boccaccio"],
["Muy difícil","Geografía","¿Cuál es la capital de los Estados Federados de Micronesia?","Palikir","Majuro","Tarawa","Honiara"],
["Muy difícil","Ciencia","¿Qué orgánulo celular contiene enzimas que degradan peróxido de hidrógeno?","Peroxisoma","Ribosoma","Nucleolo","Centrosoma"],
["Muy difícil","Historia","¿Qué batalla de 1525 terminó con la captura de Francisco I de Francia?","Pavía","Marignano","Bicoca","Cerignola"],
["Muy difícil","Arte","¿Quién pintó el políptico de Isenheim junto al escultor Nikolaus Hagenauer?","Matthias Grünewald","Lucas Cranach el Viejo","Alberto Durero","Hans Baldung Grien"],
["Muy difícil","Deportes","¿Qué país ganó el primer Mundial masculino de voleibol en 1949?","Unión Soviética","Checoslovaquia","Polonia","Italia"],
["Muy difícil","Ciencia","¿Qué isótopo se usa como referencia para la masa atómica unificada?","Carbono-12","Carbono-14","Oxígeno-16","Hidrógeno-1"],
["Muy difícil","Videojuegos","¿Qué diseñador creó el juego de simulación Populous de 1989?","Peter Molyneux","Will Wright","Sid Meier","Richard Garriott"],
["Muy difícil","Historia","¿Qué familia imperial fundó el Imperio de Trebisonda en 1204?","Grandes Comnenos","Paleólogos","Láscaris","Ángelos"],
["Muy difícil","Geografía","¿Qué cordillera separa las cuencas del Tarim y del Dzungaria?","Tian Shan","Altái","Kunlun","Pamir"],
["Muy difícil","Ciencia","¿Qué ley relaciona la potencia radiada por un cuerpo negro con la cuarta potencia de su temperatura?","Stefan-Boltzmann","Wien","Boyle-Mariotte","Faraday"],
["Muy difícil","Música","¿Quién compuso la sinfonía Turangalîla?","Olivier Messiaen","Darius Milhaud","Arthur Honegger","Francis Poulenc"],
["Muy difícil","Literatura","¿Quién escribió el libro de relatos Ficciones?","Jorge Luis Borges","Julio Cortázar","Adolfo Bioy Casares","Juan Rulfo"]
];export const bank=rows.map(([difficulty,category,prompt,...options],i)=>({id:'bank-'+i,difficulty,category,prompt,options,correct:0,mode:'choice',seconds:difficulty==='Muy fácil'?18:difficulty==='Muy difícil'?30:difficulty==='Difícil'?25:20}));

export const orderBank=[
 [
  "Muy fácil",
  "Naturaleza",
  "Ordena estos animales por su tamaño adulto típico, de menor a mayor.",
  "Mosca",
  "Conejo",
  "Oveja",
  "Elefante"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estos meses desde el comienzo del año.",
  "Enero",
  "Marzo",
  "Julio",
  "Diciembre"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estos días de la semana a partir del lunes.",
  "Lunes",
  "Martes",
  "Jueves",
  "Viernes"
 ],
 [
  "Muy fácil",
  "Naturaleza",
  "Ordena por tamaño típico adulto, de menor a mayor.",
  "Hormiga",
  "Ratón",
  "Elefante",
  "Ballena azul"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estas unidades de longitud de menor a mayor.",
  "Milímetro",
  "Centímetro",
  "Metro",
  "Kilómetro"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estas etapas de la vida de más joven a más mayor.",
  "Bebé",
  "Niño",
  "Adolescente",
  "Adulto"
 ],
 [
  "Fácil",
  "Geografía",
  "Ordena estos países por superficie, de menor a mayor.",
  "Portugal",
  "España",
  "Francia metropolitana",
  "Rusia"
 ],
 [
  "Fácil",
  "Ciencia",
  "Ordena por distancia al Sol, de más cercano a más lejano.",
  "Mercurio",
  "Tierra",
  "Júpiter",
  "Neptuno"
 ],
 [
  "Fácil",
  "Cultura general",
  "Ordena estas duraciones de menor a mayor.",
  "Segundo",
  "Minuto",
  "Hora",
  "Día"
 ],
 [
  "Fácil",
  "Historia",
  "Ordena estos inventos por fecha, del más antiguo al más reciente.",
  "Imprenta de Gutenberg",
  "Teléfono",
  "Avión de los Wright",
  "World Wide Web"
 ],
 [
  "Fácil",
  "Cine y TV",
  "Ordena estas películas por estreno original.",
  "Blancanieves (Disney)",
  "El rey león",
  "Shrek",
  "Frozen"
 ],
 [
  "Fácil",
  "Deportes",
  "Ordena estas sedes de Juegos Olímpicos de verano celebrados entre 1990 y 2024.",
  "Barcelona",
  "Sídney",
  "Londres",
  "París"
 ],
 [
  "Media",
  "Historia",
  "Ordena estos hechos del siglo XX cronológicamente.",
  "Inicio de la Primera Guerra Mundial",
  "Crac de Wall Street de la Gran Depresión",
  "Fin de la Segunda Guerra Mundial",
  "Llegada del Apolo 11 a la Luna"
 ],
 [
  "Media",
  "Geografía",
  "Ordena estas capitales europeas de sur a norte.",
  "Atenas",
  "Madrid",
  "París",
  "Oslo"
 ],
 [
  "Media",
  "Ciencia",
  "Ordena por número atómico de menor a mayor.",
  "Carbono",
  "Oxígeno",
  "Sodio",
  "Hierro"
 ],
 [
  "Media",
  "Videojuegos",
  "Ordena estas consolas por su primer lanzamiento mundial.",
  "NES / Famicom",
  "Super Nintendo",
  "PlayStation",
  "Nintendo Switch"
 ],
 [
  "Media",
  "Música",
  "Ordena estos compositores por año de nacimiento.",
  "Bach",
  "Mozart",
  "Beethoven",
  "Chopin"
 ],
 [
  "Media",
  "Deportes",
  "Ordena estos países por su Mundial masculino de fútbol entre 1980 y 2015.",
  "México",
  "Francia",
  "Alemania",
  "Brasil"
 ],
 [
  "Difícil",
  "Historia",
  "Ordena estos tratados por fecha de firma.",
  "Tordesillas",
  "Westfalia",
  "Utrecht",
  "Versalles"
 ],
 [
  "Difícil",
  "Ciencia",
  "Ordena estos elementos por número atómico creciente.",
  "Magnesio",
  "Cloro",
  "Cobre",
  "Plata"
 ],
 [
  "Difícil",
  "Arte",
  "Ordena estos pintores por año de nacimiento.",
  "Leonardo da Vinci",
  "Rembrandt",
  "Francisco de Goya",
  "Claude Monet"
 ],
 [
  "Difícil",
  "Literatura",
  "Ordena estas novelas por primera publicación.",
  "Frankenstein",
  "Moby Dick",
  "Drácula",
  "1984"
 ],
 [
  "Difícil",
  "Geografía",
  "Ordena estas montañas por altitud, de menor a mayor.",
  "Teide",
  "Mont Blanc",
  "Kilimanjaro",
  "Everest"
 ],
 [
  "Difícil",
  "Cine y TV",
  "Ordena estos clásicos del cine por estreno original.",
  "Metrópolis",
  "Ciudadano Kane",
  "Vértigo",
  "Pulp Fiction"
 ],
 [
  "Muy difícil",
  "Historia",
  "Ordena estas batallas por fecha, de antigua a reciente.",
  "Maratón",
  "Gaugamela",
  "Actium",
  "Manzikert"
 ],
 [
  "Muy difícil",
  "Ciencia",
  "Ordena estos metales por número atómico.",
  "Escandio",
  "Titanio",
  "Molibdeno",
  "Wolframio"
 ],
 [
  "Muy difícil",
  "Literatura",
  "Ordena estas obras por primera publicación.",
  "Madame Bovary",
  "En busca del tiempo perdido (primer tomo)",
  "Ulises (Joyce)",
  "Pedro Páramo"
 ],
 [
  "Muy difícil",
  "Música",
  "Ordena estas obras por su estreno público.",
  "La flauta mágica",
  "La consagración de la primavera",
  "Wozzeck",
  "Turangalîla"
 ],
 [
  "Muy difícil",
  "Geografía",
  "Ordena estas capitales por latitud, de sur a norte.",
  "Wellington",
  "Buenos Aires",
  "El Cairo",
  "Reikiavik"
 ],
 [
  "Muy difícil",
  "Arte",
  "Ordena estos arquitectos por año de nacimiento.",
  "Gian Lorenzo Bernini",
  "Francesco Borromini",
  "Antoni Gaudí",
  "Le Corbusier"
 ],
 [
  "Muy fácil",
  "Ciencia",
  "Ordena estos objetos por su tamaño habitual, de menor a mayor.",
  "Grano de arroz",
  "Pelota de tenis",
  "Bicicleta",
  "Autobús"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estas comidas según el momento habitual del día.",
  "Desayuno",
  "Comida",
  "Merienda",
  "Cena"
 ],
 [
  "Muy fácil",
  "Ciencia",
  "Ordena estas cantidades de agua de menor a mayor.",
  "1 gota",
  "1 vaso",
  "1 cubo",
  "1 piscina olímpica"
 ],
 [
  "Muy fácil",
  "Naturaleza",
  "Ordena estas etapas del desarrollo de una mariposa.",
  "Huevo",
  "Oruga",
  "Crisálida",
  "Mariposa adulta"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estas celebraciones dentro de un año natural.",
  "Reyes Magos",
  "San Valentín",
  "Halloween",
  "Nochebuena"
 ],
 [
  "Fácil",
  "Historia",
  "Ordena estas edades históricas de la más antigua a la más reciente.",
  "Edad Antigua",
  "Edad Media",
  "Edad Moderna",
  "Edad Contemporánea"
 ],
 [
  "Fácil",
  "Ciencia",
  "Ordena por temperatura típica estas situaciones, de menor a mayor.",
  "Interior de un congelador",
  "Nevera",
  "Habitación templada",
  "Agua hirviendo"
 ],
 [
  "Fácil",
  "Deportes",
  "Ordena estas pruebas de atletismo por distancia recorrida, de menor a mayor.",
  "Carrera de cien metros lisos",
  "Vuelta completa a la pista",
  "Media maratón",
  "Maratón"
 ],
 [
  "Fácil",
  "Geografía",
  "Ordena estas ciudades españolas de sur a norte.",
  "Málaga",
  "Madrid",
  "Valladolid",
  "Santander"
 ],
 [
  "Fácil",
  "Cine y TV",
  "Ordena estas películas por el año de estreno original.",
  "Regreso al futuro",
  "Jurassic Park",
  "Titanic",
  "Avatar"
 ],
 [
  "Media",
  "Historia",
  "Ordena estos presidentes de EE. UU. por el inicio de su mandato.",
  "John F. Kennedy",
  "Richard Nixon",
  "Ronald Reagan",
  "Barack Obama"
 ],
 [
  "Media",
  "Ciencia",
  "Ordena estas capas de la atmósfera desde la superficie hacia el espacio.",
  "Troposfera",
  "Estratosfera",
  "Mesosfera",
  "Termosfera"
 ],
 [
  "Media",
  "Videojuegos",
  "Ordena estas sagas por el estreno de su primer videojuego.",
  "Pac-Man",
  "The Legend of Zelda",
  "Pokémon",
  "Minecraft"
 ],
 [
  "Media",
  "Música",
  "Ordena estos álbumes por el año de lanzamiento.",
  "Thriller",
  "Nevermind",
  "OK Computer",
  "Random Access Memories"
 ],
 [
  "Media",
  "Geografía",
  "Ordena estos ríos por su longitud aproximada de menor a mayor.",
  "Tajo",
  "Rin",
  "Danubio",
  "Nilo"
 ],
 [
  "Difícil",
  "Historia",
  "Ordena estos monarcas españoles por el comienzo de su reinado.",
  "Carlos I",
  "Felipe III",
  "Carlos III",
  "Alfonso XIII"
 ],
 [
  "Difícil",
  "Ciencia",
  "Ordena por frecuencia creciente estas regiones del espectro electromagnético.",
  "Microondas",
  "Infrarrojo",
  "Ultravioleta",
  "Rayos X"
 ],
 [
  "Difícil",
  "Literatura",
  "Ordena estas obras por su primera publicación.",
  "Don Quijote (primera parte)",
  "Los viajes de Gulliver",
  "Orgullo y prejuicio",
  "Los miserables"
 ],
 [
  "Difícil",
  "Arte",
  "Ordena estas obras por su fecha aproximada de creación.",
  "La última cena (Leonardo)",
  "Las meninas",
  "La libertad guiando al pueblo",
  "Guernica"
 ],
 [
  "Difícil",
  "Deportes",
  "Ordena estos países por el año de su primer Mundial masculino de fútbol ganado.",
  "Uruguay",
  "Italia",
  "Alemania",
  "Brasil"
 ],
 [
  "Muy difícil",
  "Ciencia",
  "Ordena estos elementos por número atómico creciente.",
  "Galio",
  "Kriptón",
  "Indio",
  "Xenón"
 ],
 [
  "Muy difícil",
  "Historia",
  "Ordena estas dinastías chinas por fecha de inicio.",
  "Han",
  "Tang",
  "Song",
  "Ming"
 ],
 [
  "Muy difícil",
  "Literatura",
  "Ordena estos libros por su primera publicación.",
  "La educación sentimental",
  "Los hermanos Karamázov",
  "La metamorfosis",
  "El proceso"
 ],
 [
  "Muy difícil",
  "Música",
  "Ordena estas óperas por año de estreno.",
  "Las bodas de Fígaro",
  "El barbero de Sevilla (Rossini)",
  "Rigoletto",
  "Carmen"
 ],
 [
  "Muy difícil",
  "Geografía",
  "Ordena estas islas por superficie, de menor a mayor.",
  "Córcega",
  "Sicilia",
  "Irlanda",
  "Islandia"
 ],
 [
  "Muy fácil",
  "Naturaleza",
  "Ordena estos animales por tamaño adulto típico, de mayor a menor.",
  "Ballena azul",
  "Jirafa",
  "Perro doméstico mediano",
  "Ratón"
 ],
 [
  "Muy fácil",
  "Ciencia",
  "Ordena por masa aproximada estos objetos cotidianos, de menor a mayor.",
  "Clip de papel",
  "Manzana",
  "Maleta llena",
  "Coche"
 ],
 [
  "Muy fácil",
  "Cultura general",
  "Ordena estos meses de enero a diciembre.",
  "Febrero",
  "Abril",
  "Septiembre",
  "Noviembre"
 ],
 [
  "Muy fácil",
  "Deportes",
  "Ordena por cantidad de jugadores de un equipo en pista, de menor a mayor.",
  "Tenis individual",
  "Vóley playa",
  "Baloncesto",
  "Fútbol"
 ],
 [
  "Muy fácil",
  "Naturaleza",
  "Ordena las fases de crecimiento de una planta con flor.",
  "Semilla",
  "Germinación",
  "Planta joven",
  "Floración"
 ],
 [
  "Fácil",
  "Cine y TV",
  "Ordena estas películas de Pixar por su estreno original.",
  "Toy Story",
  "Buscando a Nemo",
  "Ratatouille",
  "Coco"
 ],
 [
  "Fácil",
  "Ciencia",
  "Ordena estos planetas por distancia media al Sol.",
  "Venus",
  "Marte",
  "Saturno",
  "Urano"
 ],
 [
  "Fácil",
  "Historia",
  "Ordena estos acontecimientos históricos de más antiguo a más reciente.",
  "Construcción de las pirámides de Guiza",
  "Caída del Imperio romano de Occidente",
  "Llegada de Colón a América",
  "Primer vuelo de los hermanos Wright"
 ],
 [
  "Fácil",
  "Gastronomía",
  "Ordena estos recipientes por su capacidad habitual, de menor a mayor.",
  "Cucharilla de café",
  "Taza de desayuno",
  "Botella de vino",
  "Garrafa de agua"
 ],
 [
  "Fácil",
  "Música",
  "Ordena estas notas de una misma octava de grave a aguda.",
  "Do",
  "Mi",
  "Sol",
  "Si"
 ],
 [
  "Media",
  "Deportes",
  "Ordena por el año de su primera medalla de oro olímpica en baloncesto masculino.",
  "Estados Unidos",
  "Unión Soviética",
  "Yugoslavia",
  "Argentina"
 ],
 [
  "Media",
  "Historia",
  "Ordena estas primeras llegadas y expediciones por fecha.",
  "Colón al Caribe",
  "Primera vuelta al mundo completada",
  "Expedición al Polo Sur de Amundsen",
  "Llegada del Apolo 11 a la Luna"
 ],
 [
  "Media",
  "Ciencia",
  "Ordena estos elementos por número atómico creciente.",
  "Hidrógeno",
  "Nitrógeno",
  "Neón",
  "Calcio"
 ],
 [
  "Media",
  "Geografía",
  "Ordena estos países por superficie total de menor a mayor.",
  "Bélgica",
  "Grecia",
  "Suecia",
  "Canadá"
 ],
 [
  "Media",
  "Cine y TV",
  "Ordena estas películas de animación según su estreno original.",
  "Bambi",
  "La sirenita (Disney)",
  "Monstruos, S. A.",
  "Del revés"
 ],
 [
  "Difícil",
  "Literatura",
  "Ordena estas novelas por fecha de publicación original.",
  "Cándido",
  "Orgullo y prejuicio",
  "Jane Eyre",
  "El gran Gatsby"
 ],
 [
  "Difícil",
  "Ciencia",
  "Ordena estos planetas por diámetro ecuatorial de menor a mayor.",
  "Mercurio",
  "Marte",
  "Venus",
  "Tierra"
 ],
 [
  "Difícil",
  "Música",
  "Ordena estas óperas de Mozart por su estreno.",
  "Idomeneo",
  "Las bodas de Fígaro",
  "Don Giovanni",
  "La flauta mágica"
 ],
 [
  "Difícil",
  "Historia",
  "Ordena estos acontecimientos de más antiguo a más reciente.",
  "Caída de Constantinopla",
  "Inicio de la Reforma de Lutero",
  "Paz de Westfalia",
  "Revolución francesa"
 ],
 [
  "Difícil",
  "Geografía",
  "Ordena estos países por superficie total de menor a mayor.",
  "Nepal",
  "Chile",
  "Kazajistán",
  "Australia"
 ],
 [
  "Muy difícil",
  "Ciencia",
  "Ordena estos elementos por número atómico creciente.",
  "Itrio",
  "Paladio",
  "Cerio",
  "Hafnio"
 ],
 [
  "Muy difícil",
  "Arte",
  "Ordena por año de nacimiento a estos artistas.",
  "Sandro Botticelli",
  "Caravaggio",
  "Édouard Manet",
  "Pablo Picasso"
 ],
 [
  "Muy difícil",
  "Historia",
  "Ordena estos acontecimientos por fecha.",
  "Edicto de Milán",
  "Coronación imperial de Carlomagno",
  "Batalla de Hastings",
  "Paz de Augsburgo"
 ],
 [
  "Muy difícil",
  "Literatura",
  "Ordena estas obras por primera publicación.",
  "Las penas del joven Werther",
  "Rojo y negro",
  "Crimen y castigo",
  "La señora Dalloway"
 ],
 [
  "Muy difícil",
  "Geografía",
  "Ordena estas capitales de oeste a este por longitud.",
  "Lisboa",
  "Madrid",
  "Roma",
  "Bucarest"
 ]
].map(([difficulty,category,prompt,...options],i)=>({id:'order-'+i,difficulty,category,prompt,mode:'order',options,correct:options.map((_,j)=>j),seconds:30}));
export const estimateBank=[["Muy fácil","Cultura general","¿Cuántos minutos hay en dos horas?",120],["Muy fácil","Deportes","¿Cuántos jugadores suman los dos equipos de fútbol al comenzar con sus alineaciones completas?",22],["Muy fácil","Ciencia","¿Cuántos milímetros tiene un centímetro?",10],["Muy fácil","Cultura general","¿Cuántos días tiene un año no bisiesto?",365],["Muy fácil","Cultura general","¿Cuántas horas hay en tres días?",72],["Muy fácil","Naturaleza","¿Cuántas patas tienen cinco arañas?",40],["Fácil","Ciencia","¿Cuántos huesos tiene típicamente el esqueleto de una persona adulta?",206],["Fácil","Cultura general","¿Cuántas piezas suman ambos jugadores al comenzar una partida de ajedrez?",32],["Fácil","Deportes","¿Cuántos metros mide una maratón oficial?",42195],["Fácil","Cultura general","¿Cuántas casillas tiene un tablero de ajedrez?",64],["Fácil","Música","¿Cuántas cuerdas tiene un violín estándar?",4],["Fácil","Historia","¿En qué año llegó el ser humano a la Luna por primera vez?",1969],["Media","Ciencia","¿Cuántos segundos hay en un día completo?",86400],["Media","Historia","¿En qué año se inauguró la Torre Eiffel?",1889],["Media","Geografía","¿Cuántos metros mide el Kilimanjaro sobre el nivel del mar?",5895],["Media","Deportes","¿Cuántos metros mide una vuelta de una pista estándar de atletismo al aire libre?",400],["Media","Cultura general","¿Cuántas cartas tiene una baraja francesa estándar sin comodines?",52],["Media","Ciencia","¿A cuántos kilómetros por segundo viaja aproximadamente la luz en el vacío? (redondea al entero)",299792],["Difícil","Historia","¿En qué año se inauguró el canal de Suez?",1869],["Difícil","Ciencia","¿Cuántos minutos tarda aproximadamente la luz del Sol en llegar a la Tierra a distancia media? (admite decimales)",8.32],["Difícil","Geografía","¿Cuántos kilómetros mide aproximadamente el diámetro ecuatorial terrestre?",12756],["Difícil","Música","¿En qué año nació Ludwig van Beethoven?",1770],["Difícil","Deportes","¿En qué año se disputó el primer Mundial masculino de fútbol?",1930],["Difícil","Ciencia","¿Cuántos elementos químicos tenían nombre oficial reconocido por la IUPAC en 2025?",118],["Muy difícil","Ciencia","¿Cuántos metros por segundo es la velocidad de la luz en el vacío?",299792458],["Muy difícil","Historia","¿En qué año se produjo la batalla de Manzikert?",1071],["Muy difícil","Geografía","¿Cuántos metros mide el K2 sobre el nivel del mar?",8611],["Muy difícil","Literatura","¿En qué año se publicó por primera vez Orlando furioso?",1516],["Muy difícil","Ciencia","¿Cuántos kilómetros hay aproximadamente de media entre la Tierra y la Luna?",384400],["Muy difícil","Música","¿En qué año se estrenó La consagración de la primavera?",1913],
["Muy fácil","Cultura general","¿Cuántos minutos hay en media hora?",30,3],
["Muy fácil","Deportes","¿Cuántos aros tiene el símbolo olímpico?",5,1],
["Muy fácil","Ciencia","¿Cuántos gramos tiene un kilogramo?",1000,100],
["Muy fácil","Cultura general","¿Cuántos meses son dos años completos?",24,2],
["Muy fácil","Cultura general","¿Cuántos lados tienen tres cuadrados por separado?",12,1],
["Fácil","Cultura general","¿Cuántas letras tiene el abecedario español actual?",27,3],
["Fácil","Deportes","¿Cuántos puntos vale un triple en baloncesto?",3,1],
["Fácil","Historia","¿En qué año se celebraron los Juegos Olímpicos de Barcelona?",1992,10],
["Fácil","Música","¿Cuántas teclas tiene un piano moderno estándar?",88,8],
["Fácil","Ciencia","¿A cuántos grados Celsius hierve el agua pura a una atmósfera de presión?",100,10],
["Media","Historia","¿En qué año comenzó la Primera Guerra Mundial?",1914,15],
["Media","Geografía","¿Cuántos kilómetros mide aproximadamente el ecuador terrestre?",40075,4000],
["Media","Deportes","¿Cuántos metros mide de largo una piscina olímpica?",50,5],
["Media","Cultura general","¿Cuántos escaños tiene el Congreso de los Diputados español?",350,35],
["Media","Ciencia","¿Cuántos cromosomas tiene normalmente una célula somática humana?",46,5],
["Difícil","Historia","¿En qué año cayó Constantinopla ante los otomanos?",1453,35],
["Difícil","Ciencia","¿Cuántos pascales equivale exactamente una atmósfera estándar?",101325,10000],
["Difícil","Literatura","¿En qué año se publicó la primera parte de Don Quijote?",1605,30],
["Difícil","Geografía","¿Cuántos metros mide aproximadamente el Teide sobre el nivel del mar?",3715,370],
["Difícil","Deportes","¿En qué año se celebraron los primeros Juegos Olímpicos modernos?",1896,20],
["Muy difícil","Ciencia","¿A cuántos grados Celsius corresponde el cero absoluto?",-273.15,15],
["Muy difícil","Historia","¿En qué año se firmó la Paz de Augsburgo?",1555,30],
["Muy difícil","Literatura","¿En qué año apareció la primera edición de Ficciones de Borges?",1944,15],
["Muy difícil","Música","¿En qué año se estrenó la ópera Carmen de Bizet?",1875,25],
["Muy difícil","Geografía","¿Cuántos kilómetros cuadrados tiene aproximadamente la superficie de Islandia?",103000,10000],
["Muy fácil","Cultura general","¿Cuántos lados tienen dos triángulos por separado?",6,1],
["Muy fácil","Deportes","¿Cuántos minutos dura una parte reglamentaria de un partido de fútbol adulto?",45,5],
["Muy fácil","Ciencia","¿Cuántos centímetros hay en dos metros?",200,20],
["Muy fácil","Naturaleza","¿Cuántas patas tienen tres gatos?",12,1],
["Muy fácil","Cultura general","¿Cuántas horas tiene una semana completa?",168,15],
["Fácil","Deportes","¿Cuántos jugadores de un equipo de baloncesto están en pista?",5,1],
["Fácil","Cultura general","¿Cuántas cartas tiene una baraja española de 40 cartas si se retiran todos los reyes?",36,4],
["Fácil","Ciencia","¿Cuántos litros caben en un metro cúbico?",1000,100],
["Fácil","Geografía","¿Cuántas provincias tiene España?",50,5],
["Fácil","Música","¿Cuántos semitonos hay en una octava del sistema de doce tonos?",12,2],
["Media","Deportes","¿Cuántos centímetros mide la altura reglamentaria de una red de voleibol masculino adulto?",243,15],
["Media","Ciencia","¿A qué temperatura en grados Celsius coincide el mismo valor numérico en Fahrenheit?",-40,10],
["Media","Historia","¿En qué año entró en circulación el euro en billetes y monedas?",2002,10],
["Media","Geografía","¿Cuántos grados de latitud tiene el polo norte geográfico?",90,10],
["Media","Cultura general","¿Cuántos minutos tiene una semana completa?",10080,1000],
["Difícil","Deportes","¿Cuántos metros mide una yarda? (admite decimales)",0.9144,0.1],
["Difícil","Ciencia","¿Cuántos kilómetros mide aproximadamente el radio medio de la Tierra?",6371,600],
["Difícil","Historia","¿En qué año se proclamó la Segunda República española?",1931,15],
["Difícil","Música","¿En qué año se estrenó la Novena Sinfonía de Beethoven?",1824,20],
["Difícil","Literatura","¿En qué año se publicó la novela Frankenstein?",1818,20],
["Muy difícil","Historia","¿En qué año tuvo lugar la batalla de Hastings?",1066,30],
["Muy difícil","Ciencia","¿Cuántos metros por segundo cuadrado vale la gravedad estándar convencional? (admite decimales)",9.80665,0.5],
["Muy difícil","Geografía","¿Cuántos metros mide aproximadamente el Aconcagua sobre el nivel del mar?",6961,600],
["Muy difícil","Literatura","¿En qué año se publicó la primera parte de Fausto de Goethe?",1808,25],
["Muy difícil","Música","¿En qué año se estrenó la ópera Wozzeck de Alban Berg?",1925,20]
].map(([difficulty,category,prompt,correct,scale],i)=>({id:'estimate-'+i,difficulty,category,prompt,mode:'number',correct,tolerance:0,seconds:20,estimateScale:scale??(prompt.startsWith('¿En qué año')?20:Math.max(1,Math.abs(correct)*.1))}));

// Additional curated popular-culture questions with reveal explanations.
bank.push(...[["Fácil","Videojuegos","¿Qué criatura acompaña a Ash en el inicio de la serie Pokémon?","Pikachu","Charmander","Bulbasaur","Squirtle","Pikachu es su primer compañero en la serie animada."],["Fácil","Cine y TV","¿Qué familia animada vive en Springfield?","Los Simpson","Los Picapiedra","Los Supersónicos","Los Griffin","Springfield es la ciudad ficticia de la serie."],["Fácil","Música","¿Qué grupo publicó la canción Bohemian Rhapsody?","Queen","ABBA","The Beatles","The Rolling Stones","Queen la publicó en 1975."],["Fácil","Deportes","¿Cuántos puntos vale un gol en balonmano?","1","2","3","5","Cada gol válido suma un tanto."],["Fácil","Gastronomía","¿De qué fruta se obtiene tradicionalmente la sidra asturiana?","Manzana","Pera","Uva","Melocotón","La sidra natural asturiana se elabora con manzanas."],["Fácil","Videojuegos","¿Qué personaje utiliza habitualmente una espada y un escudo en The Legend of Zelda?","Link","Mario","Samus","Kirby","Link es el héroe de la mayoría de juegos de la saga."],["Media","Videojuegos","¿Qué empresa desarrolló originalmente Minecraft?","Mojang","Valve","Ubisoft","Capcom","Markus Persson inició el proyecto y fundó Mojang."],["Media","Cine y TV","¿En qué película aparece el hotel Overlook?","El resplandor","Psicosis","Misery","El sexto sentido","El hotel es el escenario central de la película de Kubrick."],["Media","Música","¿Qué cantante lanzó el álbum Back to Black en 2006?","Amy Winehouse","Adele","Lily Allen","Duffy","Fue el segundo álbum de estudio de Amy Winehouse."],["Media","Deportes","¿Qué país ganó el Mundial masculino de fútbol de 2010?","España","Países Bajos","Alemania","Uruguay","España venció a Países Bajos en la final."],["Media","Cultura general","¿Qué símbolo representa el número 50 en numeración romana?","L","C","V","X","L representa cincuenta; C cien."],["Media","Naturaleza","¿Qué árbol produce las bellotas?","Encina","Olivo","Pino","Haya","La encina es una especie de roble cuyos frutos son bellotas."],["Media","Videojuegos","¿Qué estudio creó originalmente Portal?","Valve","BioWare","Rockstar North","Bethesda Game Studios","Valve publicó Portal en 2007."],["Media","Cine y TV","¿Cuál es el apellido del protagonista de Breaking Bad?","White","Pinkman","Schrader","Goodman","Walter White es el protagonista."],["Difícil","Videojuegos","¿Qué compositor firmó la música principal de Chrono Trigger junto con Nobuo Uematsu y Noriko Matsueda?","Yasunori Mitsuda","Koji Kondo","Yoko Shimomura","Hitoshi Sakimoto","Mitsuda compuso la mayor parte de la banda sonora."],["Difícil","Cine y TV","¿Qué director rodó la película El apartamento de 1960?","Billy Wilder","Alfred Hitchcock","John Ford","Howard Hawks","Billy Wilder dirigió y coescribió la película."],["Difícil","Música","¿Qué grupo publicó el álbum Disintegration en 1989?","The Cure","Depeche Mode","New Order","Joy Division","Es el octavo álbum de estudio de The Cure."],["Difícil","Deportes","¿Qué ciudad organizó los Juegos Olímpicos de verano de 1988?","Seúl","Tokio","Pekín","Los Ángeles","Seúl fue sede en 1988."],["Difícil","Cultura general","¿Qué científico propuso el principio de incertidumbre?","Werner Heisenberg","Max Planck","Niels Bohr","Erwin Schrödinger","Heisenberg lo formuló en 1927."],["Difícil","Gastronomía","¿Qué especia se obtiene de los estigmas de Crocus sativus?","Azafrán","Comino","Cardamomo","Cúrcuma","El azafrán procede de los estigmas secos de la flor."],["Muy difícil","Videojuegos","¿Quién diseñó el videojuego Another World de 1991?","Éric Chahi","Jordan Mechner","Michel Ancel","Frédérick Raynal","Chahi desarrolló el juego publicado por Delphine Software."],["Muy difícil","Cine y TV","¿Quién dirigió El espíritu de la colmena de 1973?","Víctor Erice","Carlos Saura","Luis García Berlanga","José Luis Borau","Fue el primer largometraje en solitario de Erice."],["Muy difícil","Música","¿Qué grupo publicó el álbum In the Court of the Crimson King?","King Crimson","Yes","Genesis","Emerson, Lake & Palmer","Fue el debut discográfico de King Crimson en 1969."],["Muy difícil","Literatura","¿Quién escribió La muerte de Virgilio?","Hermann Broch","Robert Musil","Stefan Zweig","Joseph Roth","Broch publicó la novela en 1945."],["Muy difícil","Ciencia","¿Qué partícula subatómica recibe su nombre de Enrico Fermi y obedece la estadística de Fermi-Dirac?","Fermión","Bosón","Fotón","Gluón","Los fermiones tienen espín semientero."],["Muy fácil","Cine y TV","¿Qué animal es el protagonista de Buscando a Nemo?","Pez","Perro","Gato","Caballo","Nemo es un pez payaso."],["Muy fácil","Música","¿Cuál de estos instrumentos tiene cuerdas?","Guitarra","Tambor","Trompeta","Flauta","La guitarra produce sonido mediante sus cuerdas."],["Muy fácil","Videojuegos","¿Qué personaje se convierte en una bola rosa y absorbe enemigos?","Kirby","Mario","Sonic","Link","Kirby es un personaje de Nintendo."],["Muy fácil","Deportes","¿En qué deporte se golpea un balón por encima de una red con las manos?","Voleibol","Golf","Fútbol","Ciclismo","El voleibol se juega con una red."],["Muy fácil","Gastronomía","¿Qué alimento se obtiene al congelar una mezcla dulce y cremosa?","Helado","Pan","Sopa","Ensalada","El helado se sirve congelado."]].map(([difficulty,category,prompt,answer,b,c,d,explanation],i)=>({id:'popular-'+i,difficulty,category,prompt,mode:'choice',options:[answer,b,c,d],correct:0,seconds:difficulty==='Muy difícil'?30:difficulty==='Difícil'?25:20,explanation})));

bank.push(...varietyChoices,...modernChoices,...visualQuestions,...mysteryQuestions,...freshChoices,...deepChoices);orderBank.push(...varietyOrders,...modernOrders,...freshOrders,...deepOrders);estimateBank.push(...varietyEstimates,...modernEstimates,...freshEstimates,...deepEstimates);
// Additional curated questions at the three levels most used in longer sessions.
bank.push(...[["Media","Cine y TV","¿Qué actor interpreta a Truman Burbank en El show de Truman?","Jim Carrey","Ben Stiller","Adam Sandler","Robin Williams"],["Media","Videojuegos","¿Cómo se llama el pueblo inicial de Stardew Valley?","Pueblo Pelícano","Pueblo Paleta","Villa Kakariko","Pueblo Lavanda"],["Media","Gastronomía","¿Qué queso se utiliza tradicionalmente en una ensalada caprese?","Mozzarella","Gorgonzola","Pecorino","Mascarpone"],["Media","Geografía","¿Qué país tiene como capital a Liubliana?","Eslovenia","Eslovaquia","Croacia","Estonia"],["Media","Naturaleza","¿Qué animal marino tiene un esqueleto formado principalmente por cartílago?","Raya","Atún","Salmón","Merluza"],["Media","Ciencia","¿Qué gas se utiliza habitualmente para inflar globos que flotan?","Helio","Argón","Nitrógeno","Dióxido de carbono"],["Media","Deportes","¿En qué deporte se compite por la Copa Davis?","Tenis","Golf","Rugby","Críquet"],["Media","Historia","¿Qué civilización construyó la ciudad de Petra?","Nabateos","Fenicios","Vikingos","Etruscos"],["Difícil","Cine y TV","¿Qué director rodó la película francesa La haine (El odio)?","Mathieu Kassovitz","Luc Besson","Jean-Pierre Jeunet","Jacques Audiard"],["Difícil","Videojuegos","¿Qué estudio desarrolló originalmente Disco Elysium?","ZA/UM","Larian Studios","Obsidian Entertainment","Supergiant Games"],["Difícil","Gastronomía","¿De qué país procede originalmente el plato llamado khachapuri?","Georgia","Armenia","Turquía","Grecia"],["Difícil","Geografía","¿Qué río atraviesa la ciudad de Bratislava?","Danubio","Vístula","Elba","Dniéper"],["Difícil","Naturaleza","¿Qué mamífero pone huevos y posee un espolón venenoso en el macho?","Ornitorrinco","Equidna de hocico corto","Pangolín","Aardvark"],["Difícil","Ciencia","¿Qué elemento químico tiene el símbolo Sb?","Antimonio","Estaño","Estroncio","Selenio"],["Difícil","Deportes","¿En qué ciudad se disputaron los Juegos Olímpicos de verano de 1976?","Montreal","Múnich","Moscú","México"],["Difícil","Historia","¿Qué dinastía gobernaba China cuando se construyó gran parte de la actual Ciudad Prohibida?","Ming","Qing","Han","Song"],["Muy difícil","Cine y TV","¿Quién dirigió la película japonesa Harakiri de 1962?","Masaki Kobayashi","Akira Kurosawa","Yasujirō Ozu","Kenji Mizoguchi"],["Muy difícil","Videojuegos","¿Quién diseñó el videojuego de estrategia Populous de 1989?","Peter Molyneux","Sid Meier","Will Wright","Chris Sawyer"],["Muy difícil","Gastronomía","¿Qué nombre recibe el preparado japonés de soja fermentada con Bacillus subtilis?","Nattō","Miso","Tempeh","Shōyu"],["Muy difícil","Geografía","¿Qué estrecho separa la isla de Sajalín del continente asiático?","Estrecho de Tartaria","Estrecho de Bering","Estrecho de Tsushima","Estrecho de Soya"],["Muy difícil","Naturaleza","¿A qué orden pertenecen los colugos o lémures voladores?","Dermoptera","Chiroptera","Primates","Scandentia"],["Muy difícil","Ciencia","¿Qué unidad derivada del SI mide la actividad catalítica?","Katal","Becquerel","Siemens","Weber"],["Muy difícil","Deportes","¿Qué país ganó la primera Copa Mundial de rugby masculino en 1987?","Nueva Zelanda","Australia","Francia","Inglaterra"],["Muy difícil","Historia","¿Qué rey de Inglaterra fue derrotado en la batalla de Bosworth de 1485?","Ricardo III","Eduardo IV","Enrique VI","Enrique VIII"]].map(([difficulty,category,prompt,answer,b,c,d],i)=>({id:'broadcast-fresh-'+i,difficulty,category,prompt,mode:'choice',options:[answer,b,c,d],correct:0,seconds:difficulty==='Muy difícil'?30:25})));
const expansionKey=q=>q.prompt.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');const existingExpansionKeys=new Set([...bank,...orderBank,...estimateBank].map(expansionKey));bank.push(...generalExpansion.filter(q=>{const key=expansionKey(q);if(existingExpansionKeys.has(key))return false;existingExpansionKeys.add(key);return true;}));
// Apply local contextual illustrations to all standard question formats.
for(const list of [bank,orderBank,estimateBank])for(let i=0;i<list.length;i++)list[i]=illustrate(list[i]);

const newTriviaLevels=['Muy fácil','Fácil','Media','Difícil','Muy difícil'];
const newTriviaRows=[
 ["0","Deportes","¿Con qué parte del cuerpo se hace un cabezazo en fútbol?","La cabeza","La rodilla","El pecho","El hombro"],
 ["0","Cine y TV","¿De qué color es el pelo de Marge Simpson?","Azul","Rojo","Verde","Morado"],
 ["0","Gastronomía","¿Qué fruta se exprime para hacer el zumo típico de un desayuno valenciano?","Naranja","Melocotón","Ciruela","Pera"],
 ["0","Naturaleza","¿Cuál de estos animales tiene pezuñas?","Cabra","Pingüino","Lagarto","Conejo"],
 ["0","Cultura general","¿Qué prenda te pones en las manos cuando hace frío?","Guantes","Calcetines","Bufanda","Gorro"],
 ["0","Videojuegos","¿Qué color tienen las tuberías clásicas por las que suele entrar Mario?","Verde","Morado","Blanco","Rosa"],
 ["1","Deportes","En voleibol de pista, ¿por qué zona de rotación pasa un jugador justo antes de sacar?","Por la zona 1","Por la zona 2","Por la zona 3","Por la zona 4"],
 ["1","Cine y TV","¿Qué animal es Cake, la compañera de Fionna en Hora de Aventuras?","Gata","Perra","Coneja","Zorra"],
 ["1","Gastronomía","¿Cuál es el ingrediente principal de una crema de calabacín?","Calabacín","Calabaza","Berenjena","Pepino"],
 ["1","Geografía","¿En qué comunidad autónoma española está la isla de El Hierro?","Canarias","Baleares","Galicia","Andalucía"],
 ["1","Ciencia","¿Qué órgano está protegido directamente por el cráneo?","Cerebro","Corazón","Pulmón","Estómago"],
 ["1","Música","¿Qué instrumento tiene una vara deslizante para cambiar de nota?","Trombón de varas","Saxofón","Trompa","Clarinete"],
 ["2","Deportes","¿Cómo se llama el golpe de pádel que se juega suavemente para que la pelota caiga justo detrás de la red?","Dejada","Bandeja","Víbora","Remate"],
 ["2","Cine y TV","¿Cómo se llama la empresa papelera de la versión estadounidense de The Office?","Dunder Mifflin","Sterling Cooper","Waystar Royco","Pied Piper"],
 ["2","Gastronomía","¿Qué tipo de masa se utiliza para preparar profiteroles?","Masa choux","Masa quebrada","Masa filo","Masa de pizza"],
 ["2","Música","¿Qué dúo publicó el álbum Discovery en 2001?","Daft Punk","Justice","The Chemical Brothers","Pet Shop Boys"],
 ["2","Geografía","¿Qué río pasa por la ciudad de Zamora?","Duero","Tajo","Ebro","Guadiana"],
 ["2","Videojuegos","¿Qué objeto se usa para capturar espectros en Luigi’s Mansion?","Una aspiradora","Una red","Una caña","Una cámara fotográfica"],
 ["3","Cine y TV","¿Qué actriz interpreta a Kim Wexler en Better Call Saul?","Rhea Seehorn","Anna Gunn","Carrie Coon","Elisabeth Moss"],
 ["3","Historia","¿En qué localidad murió Napoleón III durante su exilio en Inglaterra?","Chislehurst","Oxford","Bath","Brighton"],
 ["3","Gastronomía","¿Cuál es el ingrediente principal de la salsa tahini?","Sésamo","Pistacho","Semillas de girasol","Cacahuete"],
 ["3","Ciencia","¿Qué unidad del Sistema Internacional mide el flujo luminoso?","Lumen","Lux","Candela","Vatio"],
 ["3","Videojuegos","¿Cómo se llama la ciudad flotante de BioShock Infinite?","Columbia","Rapture","Dunwall","Midgar"],
 ["3","Naturaleza","¿Qué nombre reciben las plantas del género Salix?","Sauces","Bojes","Tejos","Acebos"],
 ["4","Gastronomía","¿Qué azúcar está unido a la glucosa en una molécula de maltosa?","Otra glucosa","Fructosa","Galactosa","Ribosa"],
 ["4","Ciencia","¿Qué mineral ocupa el número 7 en la escala de Mohs?","Cuarzo","Ortoclasa","Topacio","Corindón"],
 ["4","Música","¿Quién compuso la Turangalîla-Symphonie?","Olivier Messiaen","Pierre Boulez","Maurice Ravel","Darius Milhaud"],
 ["4","Geografía","¿En qué país desemboca el río Neretva en el mar Adriático?","Croacia","Bosnia y Herzegovina","Montenegro","Albania"],
 ["4","Videojuegos","¿Qué compositor firmó la banda sonora original de Fez?","Disasterpeace","C418","Danny Baranowsky","Austin Wintory"],
 ["4","Literatura","¿Quién escribió la novela La vida, instrucciones de uso?","Georges Perec","Raymond Queneau","Italo Calvino","Alain Robbe-Grillet"],
 ["3","Deportes","¿Cómo se llama el trofeo que recibe el ganador de la NHL?","Copa Stanley","Trofeo Lombardi","Copa Davis","Trofeo Larry O’Brien"],
 ["3","Deportes","En esgrima, ¿con qué arma se puede puntuar tocando cualquier parte del cuerpo rival con la punta?","Espada","Florete","Sable","Katana"],
 ["3","Cine y TV","¿Qué actor encarna a Anton Chigurh en No es país para viejos?","Javier Bardem","Benicio del Toro","Josh Brolin","Tommy Lee Jones"],
 ["3","Cine y TV","¿Qué película surcoreana sigue a las familias Kim y Park?","Parásitos","Oldboy","Burning","Memories of Murder"],
 ["3","Videojuegos","¿Qué ciudad es el escenario principal de Bloodborne?","Yharnam","Anor Londo","Boletaria","Leyndell"],
 ["3","Videojuegos","¿Cómo se llama el antagonista principal de Final Fantasy VII que empuña la Masamune?","Sephiroth","Kefka","Kuja","Seymour"],
 ["3","Historia","¿Qué tratado de 1494 fijó una línea de reparto entre las coronas de Castilla y Portugal?","Tratado de Tordesillas","Tratado de Utrecht","Tratado de Zaragoza","Tratado de Alcaçovas"],
 ["3","Historia","¿Qué emperador francés fue capturado en la batalla de Sedán de 1870?","Napoleón III","Napoleón I","Carlos X","Luis Felipe I"],
 ["3","Ciencia","¿Qué nombre recibe el paso directo de un gas a un sólido?","Deposición","Sublimación","Condensación","Solidificación"],
 ["3","Ciencia","¿Qué tipo de célula del hueso se encarga principalmente de reabsorber tejido óseo?","Osteoclasto","Osteoblasto","Condrocito","Fibroblasto"],
 ["3","Geografía","¿Qué río desemboca en el Atlántico en la ciudad portuguesa de Vila do Conde?","Ave","Duero","Miño","Mondego"],
 ["3","Geografía","¿Qué río forma parte de la frontera entre Alemania y Polonia junto con el Neisse lusaciano?","Óder","Elba","Rin","Vístula"],
 ["3","Música","¿Qué cantante interpreta la voz principal de The Cranberries en Zombie?","Dolores O’Riordan","Sinéad O’Connor","Shirley Manson","Alanis Morissette"],
 ["3","Música","¿Qué productor francés publicó el álbum Oxygène en 1976?","Jean-Michel Jarre","Vangelis","Klaus Schulze","Mike Oldfield"],
 ["3","Literatura","¿Qué personaje de Julio Verne emprende un viaje alrededor del mundo junto a su criado Passepartout?","Phileas Fogg","Capitán Nemo","Miguel Strogoff","Cyrus Smith"],
 ["3","Gastronomía","¿Qué guindilla mexicana se obtiene al ahumar y secar un jalapeño maduro?","Chipotle","Ancho","Pasilla","Cascabel"],
 ["4","Deportes","¿Cuál es la última prueba de un decatlón de atletismo al aire libre?","1500 metros","400 metros","110 metros vallas","Lanzamiento de jabalina"],
 ["4","Deportes","¿Qué caballo ganó la Triple Corona estadounidense de 1973?","Secretariat","Seattle Slew","Affirmed","American Pharoah"],
 ["4","Cine y TV","¿Quién dirigió Cleo de 5 a 7?","Agnès Varda","Chantal Akerman","Claire Denis","Marguerite Duras"],
 ["4","Cine y TV","¿Qué actor interpreta a Harry Lime en El tercer hombre?","Orson Welles","Joseph Cotten","Trevor Howard","Alida Valli"],
 ["4","Videojuegos","¿Qué estudio desarrolló la versión original de Ico para PlayStation 2?","Team Ico","Naughty Dog","Polyphony Digital","Sucker Punch"],
 ["4","Videojuegos","¿Qué estudio desarrolló el primer LittleBigPlanet de PlayStation 3?","Media Molecule","Sumo Digital","Insomniac Games","Guerrilla Games"],
 ["4","Historia","¿Qué emperador romano sucedió a Nerva en el año 98?","Trajano","Adriano","Domiciano","Antonino Pío"],
 ["4","Historia","¿Qué emperador bizantino ordenó reconstruir Santa Sofía tras la revuelta de Niká?","Justiniano I","Heraclio","Basilio II","Constantino XI"],
 ["4","Ciencia","¿Qué enzima sintetiza ADN usando una plantilla de ARN?","Transcriptasa inversa","ARN polimerasa","ADN ligasa","Topoisomerasa"],
 ["4","Ciencia","¿Qué teorema vincula las simetrías continuas de una acción con leyes de conservación?","Teorema de Noether","Teorema de Stokes","Teorema de Bayes","Teorema de Green"],
 ["4","Geografía","¿Qué país tiene una costa en el mar Caspio y otra en el golfo de Omán?","Irán","Pakistán","Azerbaiyán","Turkmenistán"],
 ["4","Geografía","¿Qué río sale del lago Baikal?","Angará","Selengá","Lena","Amur"],
 ["4","Música","¿Qué compositor escribió la ópera El castillo de Barbazul?","Béla Bartók","Zoltán Kodály","Leoš Janáček","Karol Szymanowski"],
 ["4","Música","¿Qué instrumento toca John Coltrane en la grabación original de My Favorite Things de 1960?","Saxofón soprano","Saxofón barítono","Clarinete bajo","Flauta travesera"],
 ["4","Literatura","¿Quién escribió Si una noche de invierno un viajero?","Italo Calvino","Umberto Eco","Cesare Pavese","Alberto Moravia"],
 ["4","Gastronomía","¿Qué cereal se maltea para elaborar un whisky escocés single malt?","Cebada","Centeno","Maíz","Trigo"]
];
for(const [index,[level,category,prompt,...options]] of newTriviaRows.entries()){
 const question={id:'official-trivia-'+index,difficulty:newTriviaLevels[level],category,prompt,mode:'choice',options,correct:0,seconds:level>=4?30:level===3?25:20};
 const key=expansionKey(question);
 if(existingExpansionKeys.has(key))continue;
 existingExpansionKeys.add(key);
 bank.push(illustrate(question));
}
