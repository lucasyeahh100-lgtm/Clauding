const nf = new Intl.NumberFormat('en-GB'); export const int = (n: number) => nf.format(Math.round(n));
export const big = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : int(n));
export const short = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(0)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(0)}k` : int(n));
export const dist = (km: number, miles: boolean) => `${int(miles ? km * 0.621371 : km)} ${miles ? 'mi' : 'km'}`;
export const temp = (c: number, f: boolean) => `${Math.round(f ? c * 1.8 + 32 : c)}°${f ? 'F' : 'C'}`;
