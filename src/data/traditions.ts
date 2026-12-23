// cc|greeting|gift-bringer|main celebration|at the table|what makes it special
const RAW = `AU|Merry Christmas|Santa, sometimes in board shorts|25 December|Prawns, cold ham, pavlova|Christmas lands in midsummer, so carols are sung outdoors by candlelight and lunch often happens at the beach.
NZ|Meri Kirihimete|Santa|25 December|Barbecued lamb, new potatoes, pavlova|The pōhutukawa bursts into crimson flower in December and is known as the country’s Christmas tree.
JP|Merii Kurisumasu|Santa-san|24 December|Fried chicken and strawberry shortcake|Christmas Eve is a night for couples and light displays. Families order their fried chicken weeks ahead.
KR|Meri Keuriseumaseu|Santa Haraboji|25 December|Decorated cream cakes|A public holiday that mixes church services, city lights and cake shared with friends.
PH|Maligayang Pasko|Santa, and godparents|24 December, midnight|Bibingka, puto bumbong, ham|The season starts in September. Nine dawn Masses, Simbang Gabi, lead up to the Noche Buena feast.
CN|Shèngdàn Kuàilè|Shèngdàn Lǎorén|24 December|Gift-wrapped apples|Not a public holiday, but city streets sparkle and friends exchange “peace apples” on Christmas Eve.
IN|Merry Christmas, Bada Din Mubarak|Santa, or Christmas Baba|25 December|Plum cake, kulkuls, biryani|Paper-star lanterns hang outside homes, and mango or banana trees are sometimes decorated instead of firs.
LB|Milad Majid|Papa Noël|24 and 25 December|Sugared almonds, bûche de Noël|Families plant chickpeas and lentils on damp cotton weeks before, so green shoots surround the nativity.
PS|Eid Milad Majid|Baba Noel|24 December|Roast lamb, date-filled maamoul|A procession enters Manger Square in Bethlehem on Christmas Eve, before Midnight Mass.
GE|Gilotsavt Shoba-Akhal Tsels|Tovlis Babua, Grandfather Snow|7 January|Satsivi, khachapuri, gozinaki|Homes stand a chichilaki, a tree made of curled hazelnut shavings. Crowds walk together in the Alilo procession.
ET|Melkam Genna|Family and church|7 January|Doro wat with injera|Worshippers dress in white, services run through the night, and a hockey-like game also called genna is played.
KE|Heri ya Krismasi|Father Christmas|25 December|Nyama choma, chapati|City families travel to their home villages. Churches are decorated with ribbons, balloons and flowers.
NG|Merry Christmas|Father Christmas|25 December|Jollof rice, fried meat|New outfits, street fireworks and huge homecomings. Children visit neighbours for rice and small gifts.
GH|Afehyia Pa|Father Christmas|25 December|Fufu, jollof, chicken stew|Cocoa harvest season ends around Christmas, so families reunite with something to celebrate.
ZA|Geseënde Kersfees, uKhisimusi omuhle|Father Christmas|25 December|Braai, malva pudding, trifle|Schools are on summer break. Lunch is outside, often around the fire.
FI|Hyvää joulua|Joulupukki, the Yule Goat|24 December|Ham, root-vegetable casseroles, rice porridge|Christmas Peace is declared in Turku at noon. Families go to the sauna, then light candles in the cemetery.
SE|God Jul|Jultomten|24 December|Julbord: herring, ham, meatballs|St Lucia processions light up 13 December. Christmas Eve pauses at 3 pm for an old Donald Duck special.
NO|God jul|Julenisse|24 December|Pinnekjøtt or ribbe, multekrem|Church bells ring Christmas in at 5 pm. Some families hide the brooms, to keep witches from borrowing them.
DK|Glædelig jul|Julemanden|24 December|Roast duck or pork, risalamande|Everyone joins hands to dance around a tree lit with real candles. Whoever finds the whole almond wins a prize.
IS|Gleðileg jól|The thirteen Yule Lads|24 December|Smoked lamb, leaf bread|One Yule Lad comes each night from 12 December. New books are given on Christmas Eve and read until late.
PL|Wesołych Świąt|Święty Mikołaj, Gwiazdor or an angel|24 December|Twelve dishes, with beetroot soup and carp|Hay lies under the tablecloth and one place is left empty for an unexpected guest.
UA|Z Rizdvom Khrystovym|Saint Nicholas, on 6 December|24 and 25 December|Kutia, a sweet wheat pudding|Carollers carry a bright star, and a sheaf of wheat called the didukh stands in the home. Since 2023 the holiday is on 25 December.
DE|Frohe Weihnachten|Christkind or Weihnachtsmann|24 December|Potato salad and sausages, then goose|The home of the Christmas market. Children clean their boots for Saint Nicholas on 6 December.
AT|Frohe Weihnachten|Christkind|24 December|Carp, fondue, vanilla crescents|Krampus, a horned companion of Saint Nicholas, prowls Alpine villages in early December.
CZ|Veselé Vánoce|Ježíšek, the Baby Jesus|24 December|Fried carp and potato salad|Apples are cut across to look for a star, and walnut-shell boats are floated to read the year ahead.
IT|Buon Natale|Babbo Natale, and La Befana|24 and 25 December, 6 January|Seven fishes, tortellini, panettone|Epiphany brings La Befana, a kindly witch who fills stockings with sweets, or a lump of sugar coal.
GR|Kalá Christoúgenna|Saint Basil, on 1 January|25 December|Christopsomo bread, melomakarona|Children sing kalanda with metal triangles. Boats are decorated alongside, or instead of, trees.
FR|Joyeux Noël|Père Noël|24 December|Oysters, capon, bûche de Noël|Children leave out their shoes. In Provence, the meal ends with thirteen desserts.
ES|Feliz Navidad|The Three Kings|24 December and 6 January|Seafood, roast lamb, turrón|The El Gordo lottery opens the season. The Three Kings parade through towns on the night of 5 January.
PT|Feliz Natal|Pai Natal|24 December|Salt cod with cabbage, bolo rei|The Consoada supper follows Midnight Mass, and a place may be laid for loved ones who are missing.
NL|Vrolijk Kerstfeest|Sinterklaas, on 5 December|25 and 26 December|Gourmetten, a tabletop grill|Presents mostly come early, with a teasing poem. Christmas itself lasts two days.
GB|Merry Christmas, Nadolig Llawen|Father Christmas|25 December|Roast turkey, mince pies, pudding|Paper crowns from crackers, a pantomime trip, and Boxing Day the morning after.
IE|Nollaig Shona|Santy|25 December|Turkey, ham, spiced beef|A candle burns in the window on Christmas Eve. 6 January is Nollaig na mBan, Women’s Christmas.
BR|Feliz Natal|Papai Noel|24 December|Turkey, bacalhau, rabanada|Supper is at midnight in the summer heat, and friends play amigo secreto to swap gifts.
CO|Feliz Navidad|The Baby Jesus|24 December|Buñuelos and natilla|It all begins on 7 December, when streets are lined with candles for the Day of the Little Candles.
VE|Feliz Navidad|The Baby Jesus|24 December|Hallacas, pan de jamón|In Caracas, streets have been closed so people can roller-skate to the early Mass.
MX|Feliz Navidad|The Baby Jesus, Santa, the Three Kings|24 December and 6 January|Bacalhau, romeritos, ponche|Las Posadas re-enact the search for an inn over nine nights, with songs, lanterns and piñatas.
US|Merry Christmas|Santa Claus|25 December|Turkey or ham, cookies, eggnog|Stockings by the fire, milk and cookies for Santa, and whole streets competing with lights.
CA|Merry Christmas, Joyeux Noël|Santa Claus, Père Noël|25 December|Turkey, tourtière, butter tarts|Santa even has a postal code, H0H 0H0, and volunteers help answer letters sent there.`;
export interface Tradition { cc: string; greet: string; who: string; when: string; food: string; text: string }
export const TRADITIONS: Tradition[] = RAW.split('\n').map(l => { const [cc, greet, who, when, food, text] = l.split('|'); return { cc, greet, who, when, food: food.replace('Bacalhau, romeritos', 'Bacalao, romeritos'), text }; });
