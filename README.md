# Weather Now — take-home

Simple React app that:
- Converts city name → coordinates using Open-Meteo Geocoding API.
- Fetches current weather (`current_weather=true`) from Open-Meteo.
- Plain CSS, responsive, error handling.

## Run locally
1. `npm install`
2. `npm run dev`

## APIs used
- Geocoding: https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1
- Weather: https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true&timezone=auto

## Notes
- No API key needed (Open-Meteo).
- ChatGPT session used for approach: **paste the link to this conversation**.
