"use client";

import { useState } from "react";
import RouteCard from "@/components/RouteCard"

export default function Home() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showRoute, setShowRoute] = useState(false);
  const [error, setError] = useState("")

  function handFindRoute(){
    if (from === "" || to === "") {
      setError("Please enter both locations.");
      setShowRoute(false);
      return;
  }
    console.log("From:", from);
    console.log("To:", to);
    setError("");
    setShowRoute(true);
    
  } 

  const fakeRoute = {
    duration: 47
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
      className="w-full border border-gray-300 rounded-lg px-4 py-3"
        />
      </div>

      <div>
        <label htmlFor="to" className="block text-sm font-medium text-gray-700 mb-2">To: </label>
        <input
          type="text"
          placeholder="Enter destination"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3"
        />
      </div>

      <button onClick={handFindRoute}
      className="w-full bg-blue-600 text-white hover:bg-blue-700 cursor-pointer font-medium py-3 rounded-lg">
        Find Route
      </button>
      {showRoute && <RouteCard duration={fakeRoute.duration} />}
      {error && <p className="mt-4 text-sm text-red-600">
        {error}
        </p>}
      {showRoute && (
  <div className="mt-5 border border-grey-200 rounded-x1 p-6">

    <p className="text-2xl font-bold mt-2 mb-5">
      47 minutes
      </p>

    <div className = "space-y-3" >
    <p>🚶 Walk - 5 minutes</p>
    <p>🚇 F Train - 18 minutes</p>
    <p>🚌 Q25 - 16 minutes</p>
    <p>🚶 Walk - 8 minutes</p>
    </div>
  </div>
)}
  </div>
    </main>
  );
}
