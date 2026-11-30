import { buildMusicDNAReport } from '../engine/analyticsEngine';
import type { MusicDNAReport, NormalizedPlay } from '../types/musicdna';

const SAMPLE_POOLS: Record<number, { artist: string; track: string; album: string; weight: number }[]> = {
  2018: [
    { artist: 'Led Zeppelin', track: 'Ramble On', album: 'Led Zeppelin II', weight: 14 },
    { artist: 'Led Zeppelin', track: 'Stairway to Heaven', album: 'Led Zeppelin IV', weight: 12 },
    { artist: 'Greta Van Fleet', track: 'Highway Tune', album: 'From the Fires', weight: 11 },
    { artist: 'Jack Johnson', track: 'Better Together', album: 'In Between Dreams', weight: 9 },
    { artist: 'Red Hot Chili Peppers', track: 'Californication', album: 'Californication', weight: 10 },
  ],
  2019: [
    { artist: 'Led Zeppelin', track: 'Whole Lotta Love', album: 'Led Zeppelin II', weight: 15 },
    { artist: 'Red Hot Chili Peppers', track: 'Scar Tissue', album: 'Californication', weight: 13 },
    { artist: 'Greta Van Fleet', track: 'Black Smoke Rising', album: 'From the Fires', weight: 9 },
    { artist: 'Pink Floyd', track: 'Wish You Were Here', album: 'Wish You Were Here', weight: 10 },
    { artist: 'Bob Marley & The Wailers', track: 'Jamming', album: 'Exodus', weight: 11 },
  ],
  2020: [
    { artist: 'Pearl Jam', track: 'Black', album: 'Ten', weight: 14 },
    { artist: 'Led Zeppelin', track: 'Kashmir', album: 'Physical Graffiti', weight: 12 },
    { artist: 'Red Hot Chili Peppers', track: 'Snow (Hey Oh)', album: 'Stadium Arcadium', weight: 10 },
    { artist: 'Nirvana', track: 'Come As You Are', album: 'Nevermind', weight: 9 },
    { artist: 'Charlie Brown Jr.', track: 'Céu Azul', album: 'Música Popular Caiçara', weight: 8 },
  ],
  2021: [
    { artist: 'Led Zeppelin', track: 'Over the Hills and Far Away', album: 'Houses of the Holy', weight: 11 },
    { artist: 'Creedence Clearwater Revival', track: 'Fortunate Son', album: 'Willy and the Poor Boys', weight: 12 },
    { artist: 'Linkin Park', track: 'Numb', album: 'Meteora', weight: 10 },
    { artist: 'Bob Marley & The Wailers', track: 'Jamming', album: 'Exodus', weight: 9 },
    { artist: 'The Kooks', track: 'Naive', album: 'Inside In / Inside Out', weight: 8 },
  ],
  2022: [
    { artist: 'Fleetwood Mac', track: 'Dreams', album: 'Rumours', weight: 14 },
    { artist: 'Led Zeppelin', track: 'Going to California', album: 'Led Zeppelin IV', weight: 10 },
    { artist: 'Red Hot Chili Peppers', track: 'Under the Bridge', album: 'Blood Sugar Sex Magik', weight: 11 },
    { artist: 'Dire Straits', track: 'Sultans of Swing', album: 'Dire Straits', weight: 9 },
    { artist: 'America', track: 'A Horse with No Name', album: 'America', weight: 8 },
  ],
  2023: [
    { artist: 'Red Hot Chili Peppers', track: 'Otherside', album: 'Californication', weight: 13 },
    { artist: 'Tom Misch', track: 'It Runs Through Me', album: 'Geography', weight: 12 },
    { artist: 'America', track: 'Ventura Highway', album: 'Homecoming', weight: 10 },
    { artist: 'Parcels', track: 'Tieduprightnow', album: 'Parcels', weight: 9 },
    { artist: 'Pink Floyd', track: 'Time', album: 'The Dark Side of the Moon', weight: 8 },
  ],
  2024: [
    { artist: 'Parcels', track: 'Lightenup', album: 'Parcels', weight: 12 },
    { artist: 'Lofi Fruits Music', track: 'Midnight Espresso', album: 'Lofi Study', weight: 11 },
    { artist: 'Fred again..', track: 'Delilah (pull me out of this)', album: 'Actual Life 3', weight: 10 },
    { artist: 'Tame Impala', track: 'The Less I Know The Better', album: 'Currents', weight: 9 },
    { artist: 'Linkin Park', track: 'In the End', album: 'Hybrid Theory', weight: 8 },
    { artist: 'SZA', track: 'Snooze', album: 'SOS', weight: 7 },
  ],
  2025: [
    { artist: 'Led Zeppelin', track: 'Ramble On', album: 'Led Zeppelin II', weight: 14 },
    { artist: 'Chris Stapleton', track: 'Tennessee Whiskey', album: 'Traveller', weight: 12 },
    { artist: 'Parcels', track: 'Overnight', album: 'Day/Night', weight: 10 },
    { artist: 'Dire Straits', track: 'Money for Nothing', album: 'Brothers in Arms', weight: 9 },
    { artist: 'Red Hot Chili Peppers', track: 'Dark Necessities', album: 'The Getaway', weight: 9 },
  ],
  2026: [
    { artist: 'Red Hot Chili Peppers', track: 'Can’t Stop', album: 'By the Way', weight: 15 },
    { artist: 'Led Zeppelin', track: 'The Ocean', album: 'Houses of the Holy', weight: 13 },
    { artist: 'Dire Straits', track: 'Sultans of Swing', album: 'Dire Straits', weight: 12 },
    { artist: 'Chris Stapleton', track: 'White Horse', album: 'Higher', weight: 10 },
    { artist: 'Tom Petty', track: "Runnin' Down A Dream", album: 'Full Moon Fever', weight: 9 },
  ],
};

export function createSampleReport(): { plays: NormalizedPlay[]; report: MusicDNAReport } {
  const plays: NormalizedPlay[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const [yearStr, pool] of Object.entries(SAMPLE_POOLS)) {
    const year = Number(yearStr);
    const totalWeight = pool.reduce((s, i) => s + i.weight, 0);
    const count = year === 2024 ? 1400 : 950;
    const platforms = year <= 2019 ? ['Samsung Galaxy S8+', 'PlayStation 4', 'Windows'] : year <= 2022 ? ['Moto G100', 'Windows'] : ['Android', 'Windows'];
    const countries = year === 2024 ? ['BR', 'US', 'FR', 'IT'] : ['BR', 'US'];

    for (let i = 0; i < count; i++) {
      let r = rand() * totalWeight;
      let chosen = pool[0];
      for (const item of pool) {
        r -= item.weight;
        if (r <= 0) {
          chosen = item;
          break;
        }
      }
      const month = Math.floor(rand() * 12);
      const day = 1 + Math.floor(rand() * 28);
      const hour = Math.floor(rand() * 24);
      const d = new Date(Date.UTC(year, month, day, hour, Math.floor(rand() * 60)));
      const isSkip = rand() < 0.045;
      const msPlayed = isSkip ? 8000 : 185000 + Math.floor(rand() * 90000);

      plays.push({
        tsMs: d.getTime(),
        dateStr: d.toISOString().slice(0, 10),
        year,
        month,
        hourLocal: hour,
        dayOfWeek: d.getUTCDay(),
        msPlayed,
        isValidPlay: !isSkip,
        isSkip,
        mediaType: 'music',
        track: chosen.track,
        artist: chosen.artist,
        album: chosen.album,
        uri: null,
        country: countries[Math.floor(rand() * countries.length)],
        platform: platforms[Math.floor(rand() * platforms.length)],
        shuffle: rand() < 0.36,
        offline: rand() < 0.03,
        incognito: rand() < 0.004,
        reasonStart: 'trackdone',
        reasonEnd: isSkip ? 'fwdbtn' : 'trackdone',
      });
    }
  }

  plays.sort((a, b) => a.tsMs - b.tsMs);
  const report = buildMusicDNAReport(plays, {
    mode: 'extended',
    isSample: true,
    fileCount: 10,
    totalRawRecords: plays.length,
  });

  return { plays, report };
}
