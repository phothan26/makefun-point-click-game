// dialogue.js — everything anyone says at Cape Senja Light.
// Mara remembers what the player has done: her lines change with progress.

export const OPENING_LINE =
  "Mara: Forty years I've kept this light, and tonight it goes dark on my watch. Help me relight her before dawn.";

export function stepsLeft(s) {
  let n = 0;
  if (!s.oilTaken) n++;
  if (!s.matchesTaken) n++;
  if (!s.lampLit) n++;
  return n;
}

export function objectiveLine(s) {
  if (s.lampLit) return 'The light is back — dawn breaks over the bay.';
  const n = stepsLeft(s);
  return `Relight the lamp before dawn — ${n} step${n === 1 ? '' : 's'} left`;
}

// The line shown when a hotspot is clicked with nothing (or the wrong thing) selected.
export function hotspotLine(id, s) {
  switch (id) {
    case 'lamp':
      if (s.lampLit) return 'Mara: There she burns, steady as ever. Forty years, and she still knows her work.';
      if (s.lampOiled) return 'The lamp is oiled and ready — it only wants a spark now.';
      return 'The great lamp, cold and dark. Her wick is dry as old rope — she needs oil first.';
    case 'mara':
      if (s.lampLit) return 'Mara: You did it, keeper. When I hang up my coat tonight, the light will still be burning.';
      if (s.lampOiled) return "Mara: She's oiled and waiting. Strike a match, love — gently now, she's old.";
      if (s.oilTaken && s.matchesTaken) return 'Mara: Oil and matches both? Good. Pour the oil into the lamp first, then the spark.';
      if (s.oilTaken) return "Mara: Oil's the first half of it. The matches live in the drawer by the door — I keep them dry there.";
      if (s.matchesTaken) return "Mara: Matches alone won't light a dry wick. The oil can's on the crate, by the lamp.";
      return "Mara: The logbook on the lectern tells it plain — oil first, then a match. I wrote it down so I'd never forget.";
    case 'logbook':
      if (!s.logRead) {
        return 'Logbook, 6 December: "Lamp went dark at dusk. Wick dry. Oil can on the crate, matches in the drawer. Oil first, then a spark — never the other way round."';
      }
      return 'Logbook: "Oil first, then a spark — never the other way round." Mara underlined it twice.';
    case 'oil':
      if (s.oilTaken) return 'The crate is empty now — the oil can is in your satchel.';
      return 'A brass oil can, still heavy. You take it.';
    case 'matches':
      if (s.matchesTaken) return 'The drawer hangs open, empty. The matches are in your satchel.';
      return 'A box of matches, kept dry in the drawer. You take it.';
    case 'chest':
      if (!s.chestOpen) return 'The old sea-chest, locked fast. Something shifts inside when you knock — a spare wick, by the sound of it.';
      return 'The sea-chest stands open. Inside: a spare wick, coiled neat as a sailor’s knot. The lamp has no need of it tonight.';
    default:
      return '';
  }
}

export function wrongItemLine(itemId, hotspotId) {
  if (hotspotId === 'lamp') {
    return itemId === 'matches'
      ? 'The wick is dry — a match would only singe it. Oil first.'
      : 'That won\'t work here.';
  }
  if (hotspotId === 'chest') return 'That won\'t work here — the chest is locked fast, and it keeps its own counsel.';
  if (hotspotId === 'mara') return 'Mara shakes her head with a smile. "Not on me, love — on the lamp."';
  return "That won't work here.";
}

export function useLine(itemId, hotspotId, s) {
  if (itemId === 'oil' && hotspotId === 'lamp') {
    return 'You pour the oil in slow. The wick drinks it dark. She is ready for a spark.';
  }
  if (itemId === 'matches' && hotspotId === 'lamp') {
    return 'The match flares — and the great lamp catches, warm and gold.';
  }
  return wrongItemLine(itemId, hotspotId);
}
