import subway from "../data/subway.json";

export function searchStations(query: string) {
  const text = query.trim().toLowerCase();
  if (text === "") return [];

  return subway.stations 
    .filter((station) => station.name.toLowerCase().includes(text))
    .slice(0,10);

}