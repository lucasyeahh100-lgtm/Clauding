import { useEffect, useState } from 'react';
import { getWeather, type Weather } from '../lib/weather';
import type { City } from '../data/cities';
export function useWeather(c: City | null) { const [w, set] = useState<Weather | null>(null); const id = c?.id; useEffect(() => { let on = true; set(null); if (c && c.cc !== 'NP') { const t = setTimeout(() => getWeather(c.id, c).then(x => on && set(x)), 500); return () => { on = false; clearTimeout(t); }; } return () => { on = false; }; }, [id]); return w; }
