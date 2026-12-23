// code|name|ISO numeric (Natural Earth id)|continent|population in millions (rounded, mid-2020s estimates)
const RAW = `KI|Kiribati|296|OC|0.13
NZ|New Zealand|554|OC|5.2
FJ|Fiji|242|OC|0.93
TO|Tonga|776|OC|0.1
WS|Samoa|882|OC|0.22
AU|Australia|036|OC|26.7
PG|Papua New Guinea|598|OC|10.5
SB|Solomon Islands|090|OC|0.8
VU|Vanuatu|548|OC|0.33
NC|New Caledonia|540|OC|0.29
PF|French Polynesia|258|OC|0.28
RU|Russia|643|EU|144
JP|Japan|392|AS|123
KR|South Korea|410|AS|51.7
CN|China|156|AS|1410
TW|Taiwan|158|AS|23.4
PH|Philippines|608|AS|115
ID|Indonesia|360|AS|283
MY|Malaysia|458|AS|35.5
SG|Singapore|702|AS|5.9
VN|Vietnam|704|AS|101
TH|Thailand|764|AS|71.7
KH|Cambodia|116|AS|17.6
LA|Laos|418|AS|7.8
MM|Myanmar|104|AS|54.5
MN|Mongolia|496|AS|3.5
BD|Bangladesh|050|AS|173
IN|India|356|AS|1450
NP|Nepal|524|AS|29.7
BT|Bhutan|064|AS|0.79
LK|Sri Lanka|144|AS|21.9
PK|Pakistan|586|AS|251
AF|Afghanistan|004|AS|42.6
KZ|Kazakhstan|398|AS|20.6
UZ|Uzbekistan|860|AS|36.4
KG|Kyrgyzstan|417|AS|7.2
IR|Iran|364|AS|91.6
AE|United Arab Emirates|784|AS|10.9
OM|Oman|512|AS|5.3
SA|Saudi Arabia|682|AS|33.9
QA|Qatar|634|AS|3
IQ|Iraq|368|AS|46
JO|Jordan|400|AS|11.5
LB|Lebanon|422|AS|5.8
IL|Israel|376|AS|9.4
PS|Palestine|275|AS|5.5
TR|Türkiye|792|AS|87.5
GE|Georgia|268|AS|3.8
AM|Armenia|051|AS|3
AZ|Azerbaijan|031|AS|10.3
CY|Cyprus|196|EU|1.36
MU|Mauritius|480|AF|1.27
MG|Madagascar|450|AF|32
KE|Kenya|404|AF|56.4
TZ|Tanzania|834|AF|68.6
UG|Uganda|800|AF|50
RW|Rwanda|646|AF|14.3
ET|Ethiopia|231|AF|132
EG|Egypt|818|AF|116
SD|Sudan|729|AF|50.4
ZA|South Africa|710|AF|64
NA|Namibia|516|AF|3
BW|Botswana|072|AF|2.5
ZW|Zimbabwe|716|AF|16.6
ZM|Zambia|894|AF|21.3
MZ|Mozambique|508|AF|34.6
AO|Angola|024|AF|37.9
CD|DR Congo|180|AF|109
CM|Cameroon|120|AF|29
NG|Nigeria|566|AF|233
GH|Ghana|288|AF|34.4
CI|Côte d’Ivoire|384|AF|31.9
SN|Senegal|686|AF|18.5
ML|Mali|466|AF|24.5
MA|Morocco|504|AF|38
DZ|Algeria|012|AF|46.8
TN|Tunisia|788|AF|12.3
CV|Cabo Verde|132|AF|0.52
FI|Finland|246|EU|5.6
SE|Sweden|752|EU|10.6
NO|Norway|578|EU|5.6
DK|Denmark|208|EU|6
IS|Iceland|352|EU|0.39
EE|Estonia|233|EU|1.37
LV|Latvia|428|EU|1.86
LT|Lithuania|440|EU|2.89
PL|Poland|616|EU|37.5
UA|Ukraine|804|EU|37.9
RO|Romania|642|EU|19
BG|Bulgaria|100|EU|6.4
GR|Greece|300|EU|10.4
RS|Serbia|688|EU|6.6
HR|Croatia|191|EU|3.9
SI|Slovenia|705|EU|2.1
HU|Hungary|348|EU|9.6
SK|Slovakia|703|EU|5.4
CZ|Czechia|203|EU|10.9
AT|Austria|040|EU|9.2
CH|Switzerland|756|EU|9
DE|Germany|276|EU|83.5
NL|Netherlands|528|EU|18
BE|Belgium|056|EU|11.8
LU|Luxembourg|442|EU|0.68
FR|France|250|EU|68.5
IT|Italy|380|EU|59
MT|Malta|470|EU|0.57
VA|Vatican City|336|EU|0.001
ES|Spain|724|EU|48.8
PT|Portugal|620|EU|10.7
GB|United Kingdom|826|EU|69.2
IE|Ireland|372|EU|5.4
GL|Greenland|304|NA|0.056
BR|Brazil|076|SA|212
AR|Argentina|032|SA|45.7
UY|Uruguay|858|SA|3.4
PY|Paraguay|600|SA|6.9
CL|Chile|152|SA|19.8
BO|Bolivia|068|SA|12.4
PE|Peru|604|SA|34.2
EC|Ecuador|218|SA|18.1
CO|Colombia|170|SA|52.9
VE|Venezuela|862|SA|28.4
GY|Guyana|328|SA|0.83
TT|Trinidad and Tobago|780|NA|1.37
BB|Barbados|052|NA|0.28
PR|Puerto Rico|630|NA|3.2
DO|Dominican Republic|214|NA|11.4
JM|Jamaica|388|NA|2.8
CU|Cuba|192|NA|10
BS|Bahamas|044|NA|0.4
PA|Panama|591|NA|4.5
CR|Costa Rica|188|NA|5.1
NI|Nicaragua|558|NA|6.9
GT|Guatemala|320|NA|18.4
MX|Mexico|484|NA|131
US|United States|840|NA|340
CA|Canada|124|NA|41.3
AS|American Samoa|016|OC|0.047`;
export type Continent = 'AF' | 'AS' | 'EU' | 'NA' | 'OC' | 'SA';
export const CONTINENTS: Record<Continent, string> = { AF: 'Africa', AS: 'Asia', EU: 'Europe', NA: 'North America', OC: 'Oceania', SA: 'South America' };
export interface Country { code: string; name: string; id: string; continent: Continent; pop: number }
export const COUNTRIES: Record<string, Country> = Object.fromEntries(RAW.split('\n').map(l => {
  const [code, name, id, continent, pop] = l.split('|');
  return [code, { code, name, id, continent: continent as Continent, pop: +pop }];
}));
