export function getWeatherInsight(weatherCode, temperature) {
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) {
    return "🌧 Don’t forget an umbrella, it looks rainy.";
  } else if ([0, 1].includes(weatherCode) && temperature > 25) {
    return "☀️ Great day for outdoor activities!";
  } else if ([45, 48].includes(weatherCode)) {
    return "🌫 Drive carefully, it’s foggy.";
  } else if (temperature < 5) {
    return "❄️ It’s really cold, stay warm!";
  } else if (temperature > 35) {
    return "🔥 Too hot outside, stay hydrated!";
  } else {
    return "🌤 Weather looks pleasant. Enjoy your day!";
  }
}
