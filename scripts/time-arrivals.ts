// Usage: npm run dev, then in another terminal: npm run time:arrivals
const baseUrl = process.argv[2] ?? "http://localhost:3000";
const url = baseUrl + "/api/arrivals?route=1&station=127&direction=N";
const runs = 10;

async function timeRequests() {
  const times: number[] = [];

  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    const response = await fetch(url);
    await response.json();
    const ms = Math.round(performance.now() - start);
    times.push(ms);
    console.log(`request ${i + 1}: ${response.status} in ${ms} ms`);
  }

  const sorted = [...times].sort((a, b) => a - b);
  console.log(`first: ${times[0]} ms, median: ${sorted[Math.floor(runs / 2)]} ms, slowest: ${sorted[runs - 1]} ms`);
}

timeRequests();
