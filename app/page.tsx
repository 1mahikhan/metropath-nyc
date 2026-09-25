"use client";

import { useState } from "react";
import RouteCard from "@/components/RouteCard"

export default function Home() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState("")
  const [route, setRoute] = useState(null);
  async function handleFindRoute(){
    if (from === "" || to === "") {
      setError("Please enter both locations.");
      setRoute(null);
      return;
  }
    console.log("From:", from);
    console.log("To:", to);
    setError("");
    const response = await fetch("/api/routes");
    const data = await response.json();
    setRoute(data);
    
  } 

  const fakeRoute = {
    duration: 47,
    steps: [{
      mode : "walk",
      duration: 5
    },
    {
    mode: "subway",
    line: "F",
    duration: 18  
    },
    {
      mode: "bus",
      line: "Q25",
      duration: 16
    },
    {
      mode: "walk",
      duration: 8
    }
  ]
  };


  return (
    <main className="min-h-screen bg-gray-100 flex justify-center p-6">
        <div className="w-full max-w-xl bg-white rounded-xl p-8">

      <h1 className="text-3xl font-bold text-gray-900">
        NYC Student Commute Planner</h1>
      <p className="text-gray-600 mt-2 mb-8">Plan your commute around NYC.</p>

      <div className="mb-5">
        <label
    htmlFor="from"
    className="block text-sm font-medium text-gray-700 mb-2"
    >
      From
    </label>

    <input
      id="from"
      type="text"
      placeholder="Enter starting location"
      value={from}
      onChange={(event) => setFrom(event.target.value)}
      className="w-full border border-black text-black font-bold rounded-lg px-4 py-3"
        />
      </div>

      <div>
        <label htmlFor="to" className="block text-sm font-medium text-gray-700 mb-2">To: </label>
        <input
          type="text"
          placeholder="Enter destination"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          className="w-full border border-black text-black font-bold rounded-lg px-4 py-3"
        />
      </div>

      <button onClick={handleFindRoute}
      className="w-full bg-blue-600 text-white hover:bg-blue-700 cursor-pointer font-medium py-3 rounded-lg">
        Find Route
      </button>
      {route && <RouteCard duration={route.duration}
      steps={route.steps}
      />}
      {error && <p className="mt-4 text-sm text-red-600">
        {error}
        </p>}
  </div>
    </main>
  );
}
