import React, { useState } from "react";
import "./App.css";

// Weather codes with emojis
const weatherCodeMap = {
  0: "☀️ Clear sky",
  1: "🌤️ Mainly clear",
  2: "⛅ Partly cloudy",
  3: "☁️ Overcast",
  45: "🌫️ Fog",
  48: "🌫️ Depositing rime fog",
  51: "🌦️ Light drizzle",
  53: "🌦️ Moderate drizzle",
  55: "🌦️ Dense drizzle",
  56: "🌧️ Light freezing drizzle",
  57: "🌧️ Dense freezing drizzle",
  61: "🌧️ Slight rain",
  63: "🌧️ Moderate rain",
  65: "🌧️ Heavy rain",
  66: "🌨️ Light freezing rain",
  67: "🌨️ Heavy freezing rain",
  71: "❄️ Light snow",
  73: "❄️ Moderate snow",
  75: "❄️ Heavy snow",
  77: "❄️ Snow grains",
  80: "🌧️ Slight rain showers",
  81: "🌧️ Moderate rain showers",
  82: "🌧️ Violent rain showers",
  85: "❄️ Slight snow showers",
  86: "❄️ Heavy snow showers",
  95: "⛈️ Thunderstorm",
  96: "⛈️ Thunderstorm with slight hail",
  99: "⛈️ Thunderstorm with heavy hail",
};

// Simple feels-like (heat index approximation)
function calculateFeelsLike(temp, humidity) {
  if (humidity == null) return null;
  return (
    -8.784695 +
    1.61139411 * temp +
    2.338549 * (humidity / 100) +
    -0.14611605 * temp * (humidity / 100)
  ).toFixed(1);
}

// Smart insights based on weather conditions
function getWeatherInsight(code, temp, humidity, wind) {
  const funMessages = {
    0: "☀️ Sky is clear — go outside, touch some grass 🌱",
    1: "🌤️ Mostly clear — sunglasses recommended 😎",
    2: "⛅ Partly cloudy — perfect day for chai + walk 🍵🚶",
    3: "☁️ Overcast — emo playlist activated 🎧",
    45: "🌫️ Foggy — Silent Hill vibes 👻 stay safe",
    48: "🌫️ Extra foggy — don’t get lost 🧭",
    51: "🌦️ Light drizzle — meh, just a sprinkle 💧",
    53: "🌧️ Moderate drizzle — umbrella buddy time ☔",
    55: "🌊 Heavy drizzle — rain dance certified 💃",
    61: "🌦️ Light rain — Netflix + pakora day 🍿☔",
    63: "🌧️ Steady rain — order samosas now 🥟",
    65: "⛈️ Heavy rain — monsoon mode unlocked 🌊",
    71: "❄️ Light snow — make a baby snowman ⛄",
    73: "❄️ Snowing — time for hot chocolate ☕",
    75: "🌨️ Blizzard vibes — igloo, anyone? 🏔️",
    95: "⛈️ Thunderstorm — Thor is in town ⚡",
    99: "🌩️ Super storm — time to respawn indoors 🎮"
  };

  // Base fun message
  let message = funMessages[code] || "🌍 Weather is unpredictable today!";

  // Add extra spicy commentary
  if (temp > 35) {
    message += " 🥵 It’s crazy hot — hydrate or evaporate!";
  } else if (temp < 5) {
    message += " 🥶 Cold AF — double hoodie mode on.";
  }

  if (wind > 40) {
    message += " 💨 Super windy — hold onto your hat!";
  }

  if (humidity > 80 && code < 60) {
    message += " 🌧️ Humidity monster here — chance of sneaky rain.";
  }

  return message;
}



export default function App() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  async function handleSearch(e) {
    e?.preventDefault();
    const q = city.trim();
    if (!q) {
      setError("Please enter a city name.");
      return;
    }

    setError("");
    setWeather(null);
    setLoading(true);

    try {
      // 1) Geocode: city -> lat/lon
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        q
      )}&count=1`;
      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) throw new Error("Geocoding API error");
      const geoJson = await geoRes.json();
      if (!geoJson.results || geoJson.results.length === 0) {
        setError("City not found. Try a different name.");
        setLoading(false);
        return;
      }

      const place = geoJson.results[0];
      const { latitude, longitude, name, country } = place;

      // 2) Weather: fetch current + humidity + daily uv index
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m&daily=uv_index_max&timezone=auto`;
      const weatherRes = await fetch(weatherUrl);
      if (!weatherRes.ok) throw new Error("Weather API error");
      const weatherJson = await weatherRes.json();

      if (!weatherJson.current_weather) throw new Error("No current weather data");

      // Extract humidity (nearest hourly time)
      let humidity = null;
      if (weatherJson.hourly?.time && weatherJson.hourly.relativehumidity_2m) {
        const currentTime = new Date(weatherJson.current_weather.time).getTime();
        const times = weatherJson.hourly.time.map((t) => new Date(t).getTime());
        let closestIndex = 0;
        let minDiff = Infinity;
        times.forEach((t, i) => {
          const diff = Math.abs(t - currentTime);
          if (diff < minDiff) {
            minDiff = diff;
            closestIndex = i;
          }
        });
        humidity = weatherJson.hourly.relativehumidity_2m[closestIndex];
      }

      // Calculate feels-like
      const feelsLike = calculateFeelsLike(
        weatherJson.current_weather.temperature,
        humidity
      );

      // UV Index (today's max)
      let uvIndex = null;
      if (weatherJson.daily?.uv_index_max) {
        uvIndex = weatherJson.daily.uv_index_max[0];
      }

      setWeather({
        city: name,
        country,
        timezone: weatherJson.timezone || place.timezone,
        ...weatherJson.current_weather,
        humidity,
        feelsLike,
        uvIndex,
        description:
          weatherCodeMap[weatherJson.current_weather.weathercode] ||
          "Unknown weather",
      });
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">Weather Now</header>

      <form className="searchRow" onSubmit={handleSearch}>
        <input
          className="input"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city (e.g., Mumbai, New York)"
        />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {weather && (
        <div className="card">
          <h2>
            {weather.city}, {weather.country}
          </h2>
          <p className="time">
            Observed at: {weather.time} ({weather.timezone})
          </p>

          <div className="row">
            <div className="big">
              <div className="temp">{Math.round(weather.temperature)}°C</div>
              <div className="desc">{weather.description}</div>
              {weather.feelsLike && (
                <div className="feelsLike">Feels like: {weather.feelsLike}°C</div>
              )}
            </div>

            <div className="small">
              <div>Wind: {weather.windspeed} km/h</div>
              <div>Wind dir: {weather.winddirection}°</div>
              {weather.humidity !== null ? (
                <div>Humidity: {weather.humidity}%</div>
              ) : (
                <div>Humidity: N/A</div>
              )}
              {weather.uvIndex !== null && (
                <div>UV Index: {weather.uvIndex}</div>
              )}
            </div>
          </div>
              {/* Smart insight */}
              <div className="insight">
                {getWeatherInsight(weather.weathercode, weather.temperature, weather.uvIndex)}
              </div>

        </div>
      )}

      <footer className="footer">
        Data from Open-Meteo (free, no API key required).
      </footer>
    </div>
  );
}
