import { countryName, type Schedule, type Snapshot } from './journey';
import { haversine, sunElevation } from './geo';
import { int } from './format';
import { human, localTime } from './time';
import { weatherWord, type Weather } from './weather';
import { CITY_BY_ID } from '../data/cities';
/** Bulletins are assembled from the current journey state. Weather is only mentioned when it was really fetched. */
export function bulletins(s: Snapshot, sch: Schedule, o: { home: string; wx: Weather | null; h12: boolean; units: (km: number) => string; temp: (c: number) => string }): string[] {
  const home = sch.stops.find(x => x.city.id === o.home), out: string[] = [], nx = s.to;
  if (s.phase === 'before') {
    const left = sch.launch - s.t, first = sch.stops[0];
    out.push(left < 3600000 ? `Final checks on the runway. Take-off is in ${human(left)}.` : left < 86400000 ? `This is North Pole Radio. The sleigh leaves in ${human(left)}, and the loading bay smells of gingerbread.` : `This is North Pole Radio. ${human(left)} until the sleigh leaves, and the workshop is humming.`);
    out.push(`First stop tonight’s map shows is ${first.city.name}, ${countryName(first.city)}, ${o.units(first.legKm)} from the runway. It is the first place on Earth to reach Christmas.`.replace('tonight’s map shows', 'on the flight plan'));
    if (o.wx && nx) out.push(`Weather at ${first.city.name} right now: ${weatherWord(o.wx.code).toLowerCase()}, ${o.temp(o.wx.tempC)}. Santa has packed accordingly.`);
    if (home) out.push(`For listeners in ${home.city.name}: the plan has Santa overhead at ${localTime(home.city.tz, home.arrive, o.h12)} your time. Being asleep helps.`);
    out.push(`The full flight plan covers ${sch.stops.length} cities, ${sch.totalCountries} countries and territories, and ${o.units(sch.totalKm)}.`);
    out.push('From the barn: Dasher has eaten breakfast twice, and Rudolph’s nose has passed its brightness test.');
    return out;
  }
  if (s.phase === 'complete') return [`He’s home. ${sch.stops.length} cities, ${o.units(sch.totalKm)}, and not one chimney missed on the plan.`, 'The reindeer are asleep. Please close the barn door gently.', 'From everyone at North Pole Radio: Merry Christmas.'];
  const city = s.from, loc = localTime(city.tz, s.t, o.h12);
  if (s.phase === 'stopped') out.push(`Touchdown in ${city.name}, ${countryName(city)}, where it’s ${loc}. ${city.fact}`);
  else if (nx) out.push(s.leg < 0.5 ? `Santa has left ${city.name} and is heading for ${nx.name}, ${countryName(nx)}. That’s a hop of ${o.units(s.legKm)}.` : `${nx.name} is in sight, ${o.units(s.remainingKm)} ahead. Local time there is ${localTime(nx.tz, s.t, o.h12)}.`);
  if (nx) { const e = sunElevation(nx, s.t); out.push(`${nx.name}: ${nx.fact}`, e < -12 ? `Skies over ${nx.name} are fully dark. Look up, but don’t stay up.` : `There’s still some light over ${nx.name}, so the sleigh is coming in high.`); }
  if (o.wx && nx) out.push(`Live weather at ${nx.name}: ${weatherWord(o.wx.code).toLowerCase()}, ${o.temp(o.wx.tempC)}, wind ${int(o.wx.windKmh)} km/h.`);
  if (home) { const d = home.arrive - s.t; out.push(d > 0 ? `${home.city.name}, you’re ${human(d)} away and ${o.units(haversine(s.pos, home.city))} from the sleigh.` : `${home.city.name} was visited at ${localTime(home.city.tz, home.arrive, o.h12)}. Check under the tree.`); }
  out.push(`${int(s.gifts)} presents delivered in this simulation, with ${int(s.giftsLeft)} still in the sack.`);
  return out;
}
export const homeName = (id: string) => CITY_BY_ID.get(id)?.name ?? 'your city';
