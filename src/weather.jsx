import { useState } from "react";

export default function Weather() {
  const [funMode, setFunMode] = useState(true);
  const [weatherData, setWeatherData] = useState({
    current_weather: { temperature: 32, windspeed: 15, weathercode: 0 },
    hourly: { relativehumidity_2m: [45] }
  });

  function getFunWeatherInsight(code, temp, wind, humidity) {
    if (code === 0) return "☀️ Sun’s out, grass is waiting 🌱";
    if ([51, 53, 55].includes(code)) return "☔ Chai + pakora weather!";
    if (code === 45 || code === 48) return "🌫️ Foggy… careful out there, Silent Hill vibes 👻";
    if (temp > 30) return "🥵 AC + Cold coffee = survival kit!";
    if (wind > 40) return "💨 Super windy… don’t fly away!";
    return "🌍 Weather is doing its thing today!";
  }

  function getNormalWeatherInsight(code, temp, wind, humidity) {
    if (code === 0) return "Clear sky — perfect for outdoor activities!";
    if ([51, 53, 55].includes(code)) return "It’s raining lightly, keep an umbrella handy.";
    if (code === 45 || code === 48) return "Low visibility due to fog, drive carefully.";
    if (temp > 30) return "High temperature — stay hydrated!";
    if (wind > 40) return "Strong winds today, be cautious outside.";
    return "Weather looks moderate, no major concerns.";
  }

  function getWeatherInsight(code, temp, wind, humidity) {
    return funMode
      ? getFunWeatherInsight(code, temp, wind, humidity)
      : getNormalWeatherInsight(code, temp, wind, humidity);
  }

  const weatherCode = weatherData.current_weather.weathercode;
  const temp = weatherData.current_weather.temperature;
  const wind = weatherData.current_weather.windspeed;
  const humidity = weatherData.hourly.relativehumidity_2m[0];

  return (
    <div style={{ fontFamily: "sans-serif", padding: "20px" }}>
      <h1>Weather Now</h1>
      <p>🌡️ Temp: {temp}°C</p>
      <p>💨 Wind: {wind} km/h</p>
      <p>💧 Humidity: {humidity}%</p>
      <p>
        <b>💡 Smart Insight:</b>{" "}
        {getWeatherInsight(weatherCode, temp, wind, humidity)}
      </p>

      <button
        onClick={() => setFunMode(!funMode)}
        style={{
          marginTop: "10px",
          padding: "6px 12px",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          background: "#4a90e2",
          color: "white"
        }}
      >
        {funMode ? "Switch to Normal Mode" : "Switch to Fun Mode"}
      </button>
    </div>
  );
}
