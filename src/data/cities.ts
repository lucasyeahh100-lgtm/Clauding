// name|country|lat|lon|IANA zone|something worth discovering
const RAW = `Kiritimati|KI|1.87|-157.43|Pacific/Kiritimati|The atoll was named Christmas Island because Captain Cook reached it on Christmas Eve, 1777.
Nukuʻalofa|TO|-21.14|-175.2|Pacific/Tongatapu|The capital of the only kingdom in the Pacific that was never formally colonised.
Apia|WS|-13.83|-171.76|Pacific/Apia|Samoa skipped 30 December 2011 completely when it jumped across the date line.
Auckland|NZ|-36.85|174.76|Pacific/Auckland|The pōhutukawa, New Zealand’s Christmas tree, blooms crimson here in December.
Christchurch|NZ|-43.53|172.64|Pacific/Auckland|Many expeditions to Antarctica begin with a flight from Christchurch.
Suva|FJ|-18.14|178.44|Pacific/Fiji|Fiji is made up of more than 300 islands.
Tarawa|KI|1.33|172.98|Pacific/Tarawa|Kiribati spans all four hemispheres.
Petropavlovsk|RU|53.02|158.65|Asia/Kamchatka|This port city sits beneath a pair of towering volcanoes.
Port Vila|VU|-17.73|168.32|Pacific/Efate|Vanuatu has a post office underwater, just off Hideaway Island.
Nouméa|NC|-22.27|166.45|Pacific/Noumea|The lagoon here is among the largest in the world.
Honiara|SB|-9.43|159.95|Pacific/Guadalcanal|The Solomon Islands are home to nearly a thousand islands.
Sydney|AU|-33.87|151.21|Australia/Sydney|Christmas falls in high summer, so many families have lunch at the beach.
Melbourne|AU|-37.81|144.96|Australia/Melbourne|Carols by Candlelight has been held here every Christmas Eve since 1938.
Hobart|AU|-42.88|147.33|Australia/Hobart|The Sydney to Hobart yacht race sets off each year on Boxing Day.
Brisbane|AU|-27.47|153.03|Australia/Brisbane|Queensland doesn’t use daylight saving, so Brisbane is an hour behind Sydney at Christmas.
Port Moresby|PG|-9.44|147.18|Pacific/Port_Moresby|More than 800 languages are spoken in Papua New Guinea.
Vladivostok|RU|43.12|131.89|Asia/Vladivostok|The Trans-Siberian Railway ends here, 9,289 km from Moscow.
Adelaide|AU|-34.93|138.6|Australia/Adelaide|Adelaide’s Christmas Pageant has paraded through town since 1933.
Darwin|AU|-12.46|130.84|Australia/Darwin|December is the wet season here, with spectacular lightning storms.
Tokyo|JP|35.68|139.69|Asia/Tokyo|Fried chicken and strawberry sponge cake are the classic Christmas treats.
Sapporo|JP|43.06|141.35|Asia/Tokyo|One of the snowiest big cities on Earth, with close to five metres a year.
Osaka|JP|34.69|135.5|Asia/Tokyo|Osaka’s main boulevard is lit by hundreds of thousands of lights each winter.
Seoul|KR|37.57|126.98|Asia/Seoul|Christmas Day is a national holiday in South Korea.
Busan|KR|35.18|129.08|Asia/Seoul|South Korea’s largest port, ringed by beaches and mountains.
Yakutsk|RU|62.03|129.73|Asia/Yakutsk|Among the coldest cities on Earth. January averages near −40 °C.
Denpasar|ID|-8.65|115.22|Asia/Makassar|Streets on Bali are lined with curved bamboo poles, or penjor, at festival time.
Beijing|CN|39.9|116.41|Asia/Shanghai|The first city to host both the Summer and the Winter Olympics.
Harbin|CN|45.8|126.53|Asia/Shanghai|Its winter festival builds an entire illuminated city out of ice.
Shanghai|CN|31.23|121.47|Asia/Shanghai|Apples are given on Christmas Eve: the Chinese words for “apple” and “peace” sound alike.
Guangzhou|CN|23.13|113.26|Asia/Shanghai|The Pearl River Delta around it makes a huge share of the world’s toys.
Chengdu|CN|30.57|104.07|Asia/Shanghai|Home of the giant panda research base.
Ulaanbaatar|MN|47.89|106.91|Asia/Ulaanbaatar|The coldest national capital in the world.
Taipei|TW|25.03|121.57|Asia/Taipei|Taipei 101 was the tallest building in the world until 2010.
Manila|PH|14.6|120.98|Asia/Manila|Christmas season starts in September, and star lanterns called paról shine everywhere.
Cebu|PH|10.32|123.89|Asia/Manila|Cebu has some of the oldest churches in the Philippines.
Perth|AU|-31.95|115.86|Australia/Perth|The nearest big city, Adelaide, is more than 2,000 km away.
Singapore|SG|1.35|103.82|Asia/Singapore|Orchard Road has been dressed in Christmas lights every year since the 1980s.
Kuala Lumpur|MY|3.14|101.69|Asia/Kuala_Lumpur|The Petronas Towers are still the tallest twin towers in the world.
Jakarta|ID|-6.21|106.85|Asia/Jakarta|Istiqlal Mosque and Jakarta Cathedral face each other and share parking at Christmas.
Ho Chi Minh City|VN|10.82|106.63|Asia/Ho_Chi_Minh|Crowds fill the streets around Notre-Dame Cathedral on Christmas Eve.
Hanoi|VN|21.03|105.85|Asia/Bangkok|Hanoi celebrated a thousand years as a city in 2010.
Phnom Penh|KH|11.56|104.93|Asia/Phnom_Penh|The Tonlé Sap river here reverses its flow every year.
Vientiane|LA|17.98|102.63|Asia/Vientiane|Capital of the only landlocked country in Southeast Asia.
Bangkok|TH|13.76|100.5|Asia/Bangkok|The city’s ceremonial Thai name is the longest place name in the world.
Novosibirsk|RU|55.03|82.92|Asia/Novosibirsk|Siberia’s largest city, with one of the largest opera houses in Russia.
Yangon|MM|16.87|96.2|Asia/Yangon|Myanmar runs on a half-hour time zone, six and a half hours ahead of UTC.
Dhaka|BD|23.81|90.41|Asia/Dhaka|Christmas is Boro Din here: “the big day”.
Thimphu|BT|27.47|89.64|Asia/Thimphu|A capital city that’s famous for having no traffic lights.
Kathmandu|NP|27.72|85.32|Asia/Kathmandu|Nepal’s clock is set to a rare quarter-hour offset: UTC+5:45.
Kolkata|IN|22.57|88.36|Asia/Kolkata|Park Street is hung with lights for a Christmas festival each December.
Delhi|IN|28.61|77.21|Asia/Kolkata|The Delhi Metro is one of the longest in the world.
Mumbai|IN|19.08|72.88|Asia/Kolkata|Bandra’s old lanes fill with paper-star lanterns.
Bengaluru|IN|12.97|77.59|Asia/Kolkata|Bengaluru’s annual cake show is famous for its giant sugar sculptures.
Kochi|IN|9.93|76.27|Asia/Kolkata|The Cochin Carnival runs here through the last days of December.
Colombo|LK|6.93|79.86|Asia/Colombo|Sri Lankan Christmas cake is rich with semolina, cashews and rose water.
Almaty|KZ|43.24|76.89|Asia/Almaty|The region is believed to be the birthplace of the apple.
Bishkek|KG|42.87|74.59|Asia/Bishkek|A Kyrgyz peak was named Mount Santa Claus in 2007.
Tashkent|UZ|41.3|69.24|Asia/Tashkent|Its metro stations are decorated like underground palaces.
Islamabad|PK|33.68|73.05|Asia/Karachi|A planned city, set at the foot of the Margalla Hills.
Karachi|PK|24.86|67.01|Asia/Karachi|25 December is a public holiday here: it’s also the birthday of Pakistan’s founder.
Yekaterinburg|RU|56.84|60.61|Asia/Yekaterinburg|A monument nearby marks the line between Europe and Asia.
Kabul|AF|34.56|69.21|Asia/Kabul|One of the highest capitals in the world, at around 1,800 metres.
Tehran|IR|35.69|51.39|Asia/Tehran|Ski slopes rise directly above the city.
Dubai|AE|25.2|55.27|Asia/Dubai|You can ski indoors here while it’s warm enough to swim outside.
Muscat|OM|23.59|58.41|Asia/Muscat|Frankincense, one of the three gifts of the Magi, still grows in Oman.
Baku|AZ|40.41|49.87|Asia/Baku|The lowest-lying national capital in the world, below sea level.
Tbilisi|GE|41.72|44.79|Asia/Tbilisi|Georgia’s Christmas tree is the chichilaki, made of curled wood shavings.
Yerevan|AM|40.18|44.51|Asia/Yerevan|Armenians celebrate Christmas on 6 January.
Port Louis|MU|-20.16|57.5|Indian/Mauritius|Flame trees flower bright red here in time for Christmas.
Moscow|RU|55.76|37.62|Europe/Moscow|Many Russians celebrate Christmas on 7 January.
Saint Petersburg|RU|59.93|30.34|Europe/Moscow|The Nutcracker had its premiere here in December 1892.
Baghdad|IQ|33.31|44.37|Asia/Baghdad|Christmas Day became an official public holiday across Iraq in 2020.
Riyadh|SA|24.71|46.68|Asia/Riyadh|The largest city on the Arabian Peninsula.
Doha|QA|25.29|51.53|Asia/Qatar|Home to the first World Cup final played in December.
Istanbul|TR|41.01|28.98|Europe/Istanbul|A city standing on two continents.
Demre|TR|36.24|29.99|Europe/Istanbul|Once called Myra, where Saint Nicholas, the original Santa, was bishop.
Addis Ababa|ET|9.03|38.74|Africa/Addis_Ababa|Ethiopian Christmas, Ganna, is on 7 January.
Nairobi|KE|-1.29|36.82|Africa/Nairobi|A national park with wild lions lies on the edge of the city.
Kampala|UG|0.35|32.58|Africa/Kampala|The city was built across a cluster of hills near Lake Victoria.
Dar es Salaam|TZ|-6.79|39.21|Africa/Dar_es_Salaam|The name means “haven of peace”.
Antananarivo|MG|-18.88|47.51|Indian/Antananarivo|About nine in ten of Madagascar’s wild plants and animals live nowhere else.
Helsinki|FI|60.17|24.94|Europe/Helsinki|Finland declares “Christmas Peace” at noon on 24 December.
Rovaniemi|FI|66.5|25.73|Europe/Helsinki|The official home town of Santa Claus, right on the Arctic Circle.
Tallinn|EE|59.44|24.75|Europe/Tallinn|A Christmas tree has stood in its town square since 1441, the story goes.
Riga|LV|56.95|24.11|Europe/Riga|Riga also claims the first decorated tree, in 1510.
Vilnius|LT|54.69|25.28|Europe/Vilnius|Lithuanian Christmas Eve supper has twelve dishes.
Kyiv|UA|50.45|30.52|Europe/Kyiv|“Carol of the Bells” began life as a Ukrainian folk song, Shchedryk.
Bucharest|RO|44.43|26.1|Europe/Bucharest|Carollers go door to door in masks and goat costumes.
Sofia|BG|42.7|23.32|Europe/Sofia|A coin is baked into the Christmas bread to bring luck.
Athens|GR|37.98|23.73|Europe/Athens|Greek families decorate boats as well as trees.
Nicosia|CY|35.19|33.38|Asia/Nicosia|In Cyprus and Greece it’s Saint Basil who brings the presents, at New Year.
Beirut|LB|33.89|35.5|Asia/Beirut|Chickpeas and lentils are sprouted on cotton to decorate the nativity.
Bethlehem|PS|31.7|35.21|Asia/Hebron|Midnight Mass from here is broadcast all around the world.
Jerusalem|IL|31.77|35.21|Asia/Jerusalem|The old walled city packs four historic quarters into one square kilometre.
Amman|JO|31.95|35.93|Asia/Amman|Jordan marks Christmas Day with a public holiday.
Cairo|EG|30.04|31.24|Africa/Cairo|Coptic Christmas falls on 7 January, after 43 days of fasting.
Khartoum|SD|15.5|32.56|Africa/Khartoum|The Blue Nile and the White Nile meet here.
Kigali|RW|-1.94|30.06|Africa/Kigali|Known as one of the cleanest cities in Africa.
Lusaka|ZM|-15.39|28.32|Africa/Lusaka|Zambia shares Victoria Falls with its neighbour Zimbabwe.
Harare|ZW|-17.83|31.05|Africa/Harare|Jacaranda petals turn the streets purple each spring.
Maputo|MZ|-25.97|32.57|Africa/Maputo|Its domed railway station is often listed among the most beautiful in the world.
Johannesburg|ZA|-26.2|28.05|Africa/Johannesburg|Christmas dinner is often a braai, cooked outside in the sun.
Cape Town|ZA|-33.92|18.42|Africa/Johannesburg|Adderley Street’s lights are switched on in front of a huge crowd.
Gaborone|BW|-24.63|25.92|Africa/Gaborone|The Okavango Delta, to the north, never reaches the sea.
Windhoek|NA|-22.56|17.08|Africa/Windhoek|The Namib nearby is thought to be the world’s oldest desert.
Tromsø|NO|69.65|18.96|Europe/Oslo|The sun doesn’t rise here from late November until mid-January.
Oslo|NO|59.91|10.75|Europe/Oslo|Oslo sends a Christmas tree to London every year as a thank-you.
Stockholm|SE|59.33|18.07|Europe/Stockholm|Millions of Swedes watch the same Donald Duck special at 3 pm.
Gävle|SE|60.67|17.14|Europe/Stockholm|Home of the giant straw goat that doesn’t always make it to Christmas.
Copenhagen|DK|55.68|12.57|Europe/Copenhagen|Families join hands and dance around the Christmas tree.
Warsaw|PL|52.23|21.01|Europe/Warsaw|Supper begins when the first star appears in the sky.
Kraków|PL|50.06|19.94|Europe/Warsaw|People craft glittering nativity scenes shaped like the city’s churches.
Prague|CZ|50.08|14.44|Europe/Prague|Carp is kept in the bathtub before Christmas dinner, tradition says.
Bratislava|SK|48.15|17.11|Europe/Bratislava|Its riverside castle looks out over three countries on a clear day.
Vienna|AT|48.21|16.37|Europe/Vienna|Vienna has held December markets since at least 1298.
Oberndorf|AT|47.94|12.94|Europe/Vienna|“Silent Night” was sung for the very first time here in 1818.
Budapest|HU|47.5|19.04|Europe/Budapest|Its Christmas market projects light shows on to St Stephen’s Basilica.
Belgrade|RS|44.79|20.45|Europe/Belgrade|An oak branch, the badnjak, is burned for Orthodox Christmas Eve.
Zagreb|HR|45.81|15.98|Europe/Zagreb|Its Advent market was voted Europe’s best three years running, from 2016 to 2018.
Ljubljana|SI|46.06|14.51|Europe/Ljubljana|Slovenia has three gift-bringers each winter.
Rome|IT|41.9|12.5|Europe/Rome|La Befana, a kindly witch, brings sweets on 6 January.
Vatican City|VA|41.9|12.45|Europe/Vatican|The smallest country Santa visits: you can walk across it in 20 minutes.
Naples|IT|40.85|14.27|Europe/Rome|Via San Gregorio Armeno makes nativity figures all year round.
Milan|IT|45.46|9.19|Europe/Rome|The birthplace of panettone.
Valletta|MT|35.9|14.51|Europe/Malta|A child gives the sermon at Midnight Mass in Malta.
Tunis|TN|36.81|10.18|Africa/Tunis|The ruins of ancient Carthage lie in its suburbs.
Algiers|DZ|36.75|3.06|Africa/Algiers|Algeria is the largest country in Africa.
Lagos|NG|6.52|3.38|Africa/Lagos|“Detty December” turns the whole city into one long party.
Abuja|NG|9.08|7.4|Africa/Lagos|Nigeria moved its capital here in 1991.
Yaoundé|CM|3.85|11.5|Africa/Douala|Like Rome, the city is said to be built on seven hills.
Kinshasa|CD|-4.44|15.27|Africa/Kinshasa|Kinshasa and Brazzaville face each other across the Congo River.
Luanda|AO|-8.84|13.23|Africa/Luanda|One of the largest Portuguese-speaking cities in the world.
Barcelona|ES|41.39|2.17|Europe/Madrid|Children tap a log called Tió de Nadal until it gives them presents.
Madrid|ES|40.42|-3.7|Europe/Madrid|Schoolchildren sing out the winning numbers of the Christmas lottery.
Paris|FR|48.86|2.35|Europe/Paris|Dessert is a bûche de Noël, a cake shaped like a log.
Strasbourg|FR|48.57|7.75|Europe/Paris|Its Christmas market dates back to 1570.
Zurich|CH|47.38|8.54|Europe/Zurich|A choir sings from a stage shaped like a giant Christmas tree.
Nuremberg|DE|49.45|11.08|Europe/Berlin|Its market is opened by the Christkind, in a golden crown.
Berlin|DE|52.52|13.41|Europe/Berlin|The city hosts dozens of Christmas markets every year.
Luxembourg|LU|49.61|6.13|Europe/Luxembourg|The first country in the world with free public transport nationwide.
Brussels|BE|50.85|4.35|Europe/Brussels|Children leave out a carrot for Saint Nicholas’s horse.
Amsterdam|NL|52.37|4.9|Europe/Amsterdam|Sinterklaas arrives by steamboat each November.
Reykjavík|IS|64.15|-21.94|Atlantic/Reykjavik|Icelandic children have thirteen Santas, the mischievous Yule Lads.
Edinburgh|GB|55.95|-3.19|Europe/London|Christmas Day only became a public holiday in Scotland in 1958.
London|GB|51.51|-0.13|Europe/London|The first commercial Christmas card was printed here in 1843.
Cardiff|GB|51.48|-3.18|Europe/London|A decorated horse’s skull, the Mari Lwyd, visits Welsh homes at midwinter.
Belfast|GB|54.6|-5.93|Europe/London|C. S. Lewis, who imagined a Narnia without Christmas, was born here.
Dublin|IE|53.35|-6.26|Europe/Dublin|A candle in the window is an old Irish sign of welcome.
Lisbon|PT|38.72|-9.14|Europe/Lisbon|Bolo rei, a crown-shaped cake, is on every table.
Casablanca|MA|33.57|-7.59|Africa/Casablanca|Its Hassan II Mosque has a minaret about 210 metres tall.
Dakar|SN|14.72|-17.47|Africa/Dakar|Families of different faiths share meals on each other’s holidays.
Bamako|ML|12.64|-8|Africa/Bamako|Mali’s Great Mosque of Djenné is the largest mud-brick building on Earth.
Abidjan|CI|5.36|-4.01|Africa/Abidjan|Côte d’Ivoire grows more cocoa than any other country.
Accra|GH|5.6|-0.19|Africa/Accra|“Afehyia Pa” is the Christmas greeting in Ghana.
Praia|CV|14.93|-23.51|Atlantic/Cape_Verde|The islands sit about 600 km out into the Atlantic.
Nuuk|GL|64.18|-51.72|America/Nuuk|Orange paper stars light up windows across Greenland all winter.
Fortaleza|BR|-3.73|-38.53|America/Fortaleza|One of the closest big Brazilian cities to Africa.
Salvador|BR|-12.97|-38.5|America/Bahia|Brazil’s first capital, founded in 1549.
Rio de Janeiro|BR|-22.91|-43.17|America/Sao_Paulo|A giant floating Christmas tree has often lit up its lagoon.
São Paulo|BR|-23.55|-46.63|America/Sao_Paulo|In Brazil, Papai Noel wears silk to keep cool in summer.
Montevideo|UY|-34.9|-56.16|America/Montevideo|25 December is officially “Family Day” in Uruguay.
Buenos Aires|AR|-34.6|-58.38|America/Argentina/Buenos_Aires|Fireworks fill the sky at midnight.
Ushuaia|AR|-54.8|-68.3|America/Argentina/Ushuaia|Known as the city at the end of the world.
Asunción|PY|-25.26|-57.58|America/Asuncion|Nativity scenes are perfumed with coconut-palm blossom.
Santiago|CL|-33.45|-70.67|America/Santiago|In Chile, Santa is called Viejito Pascuero.
La Paz|BO|-16.5|-68.15|America/La_Paz|Cable cars are the public transport of this mountain city.
Georgetown|GY|6.8|-58.16|America/Guyana|Pepperpot, simmered with cassareep, is the Christmas breakfast.
Caracas|VE|10.48|-66.9|America/Caracas|People roller-skate to early-morning Mass before Christmas.
Port of Spain|TT|10.65|-61.51|America/Port_of_Spain|Parang bands sing Spanish carols from house to house.
Bridgetown|BB|13.1|-59.62|America/Barbados|Crowds dress up for a Christmas morning gathering in Queen’s Park.
San Juan|PR|18.47|-66.11|America/Puerto_Rico|Christmas lasts until mid-January, with surprise singing visits called parrandas.
Santo Domingo|DO|18.49|-69.93|America/Santo_Domingo|Home of the oldest cathedral in the Americas.
Halifax|CA|44.65|-63.57|America/Halifax|Nova Scotia sends Boston a giant tree each year in thanks.
St. John’s|CA|47.56|-52.71|America/St_Johns|Disguised “mummers” visit neighbours over the twelve days of Christmas.
Bogotá|CO|4.71|-74.07|America/Bogota|Christmas begins with the Day of the Little Candles, on 7 December.
Medellín|CO|6.24|-75.58|America/Bogota|Its river and hillsides are covered in millions of lights.
Quito|EC|-0.18|-78.47|America/Guayaquil|Closer to the equator than any other capital city.
Lima|PE|-12.05|-77.04|America/Lima|Paneton with hot chocolate is a must, even in summer.
Cusco|PE|-13.53|-71.97|America/Lima|Santuranticuy, a huge craft market, takes over the square on 24 December.
Panama City|PA|8.98|-79.52|America/Panama|A canal here saves ships the long trip around South America.
Kingston|JM|17.97|-76.79|America/Jamaica|Grand Market night keeps the streets busy until dawn.
Havana|CU|23.11|-82.37|America/Havana|Christmas returned as a public holiday here in 1998.
Nassau|BS|25.05|-77.36|America/Nassau|Junkanoo parades begin in the early hours of Boxing Day.
Miami|US|25.76|-80.19|America/New_York|Palm trees get the fairy lights here.
Atlanta|US|33.75|-84.39|America/New_York|Its Garden Lights show hangs millions of bulbs over a botanic garden.
Washington|US|38.91|-77.04|America/New_York|The National Christmas Tree has been lit since 1923.
New York|US|40.71|-74.01|America/New_York|The Rockefeller Center tree has been a tradition since the 1930s.
Boston|US|42.36|-71.06|America/New_York|“Jingle Bells” may have been written in nearby Medford.
Toronto|CA|43.65|-79.38|America/Toronto|Its Santa Claus Parade began in 1905.
Montréal|CA|45.5|-73.57|America/Toronto|Réveillon, a late feast after Midnight Mass, is the main event.
Québec City|CA|46.81|-71.21|America/Toronto|Its walled old town looks like a Christmas village under snow.
Detroit|US|42.33|-83.05|America/Detroit|Its Thanksgiving parade has welcomed Santa since 1924.
Iqaluit|CA|63.75|-68.52|America/Iqaluit|There are fewer than five hours of daylight here at Christmas.
Chicago|US|41.88|-87.63|America/Chicago|Rudolph was invented here in 1939, for a department store booklet.
Winnipeg|CA|49.9|-97.14|America/Winnipeg|In December 2013 it was briefly colder here than at the Curiosity rover on Mars.
Dallas|US|32.78|-96.8|America/Chicago|“Big Tex” stands 55 feet tall at the state fair here.
New Orleans|US|29.95|-90.07|America/Chicago|Bonfires on the levees help Papa Noël find his way.
Mexico City|MX|19.43|-99.13|America/Mexico_City|Nine nights of posadas lead up to Christmas.
Oaxaca|MX|17.07|-96.73|America/Mexico_City|Artists carve giant radishes for a contest on 23 December.
Guatemala City|GT|14.63|-90.51|America/Guatemala|Families burn a paper devil in early December to sweep out bad luck.
Managua|NI|12.11|-86.24|America/Managua|La Gritería on 7 December fills the streets with song.
San José|CR|9.93|-84.08|America/Costa_Rica|The Festival de la Luz parades through town each December.
Denver|US|39.74|-104.99|America/Denver|A mile above sea level: 1,609 metres.
Calgary|CA|51.05|-114.07|America/Edmonton|Warm chinook winds can lift winter temperatures by 20 °C in hours.
Santa Fe|US|35.69|-105.94|America/Denver|Paper lanterns called farolitos glow along Canyon Road.
Phoenix|US|33.45|-112.07|America/Phoenix|Saguaro cactuses are wrapped in fairy lights.
Vancouver|CA|49.28|-123.12|America/Vancouver|A flotilla of lit-up carol ships sails around the harbour.
Seattle|US|47.61|-122.33|America/Los_Angeles|The Space Needle becomes a glowing tree when its crown is lit for Christmas.
San Francisco|US|37.77|-122.42|America/Los_Angeles|Its cable cars are the last hand-operated ones in the world.
Los Angeles|US|34.05|-118.24|America/Los_Angeles|The little-heard opening verse of “White Christmas” is set in sunny Beverly Hills.
Anchorage|US|61.22|-149.9|America/Anchorage|Alaska has a town called North Pole, with candy-cane lamp posts.
Honolulu|US|21.31|-157.86|Pacific/Honolulu|“Mele Kalikimaka” is the Hawaiian way to say Merry Christmas.
Papeete|PF|-17.54|-149.57|Pacific/Tahiti|Tahitian flower crowns stand in for tinsel.
Pago Pago|AS|-14.28|-170.7|Pacific/Pago_Pago|One of the last places on Earth to reach Christmas Day.`;
export interface City { id: string; name: string; cc: string; lat: number; lon: number; tz: string; fact: string }
export const CITIES: City[] = RAW.split('\n').map(l => {
  const [name, cc, lat, lon, tz, fact] = l.split('|');
  return { id: (name.normalize('NFD').replace(/[^a-zA-Z ]/g, '').trim().replace(/ +/g, '-') || cc).toLowerCase(), name, cc, lat: +lat, lon: +lon, tz, fact };
});
export const CITY_BY_ID = new Map(CITIES.map(c => [c.id, c]));
