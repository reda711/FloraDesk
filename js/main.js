import { getWeatherData } from "./weather.js";
const weatherForm = document.getElementById("weather-form");

const normalizeName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

weatherForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  document.getElementById("weather-out").innerHTML = ""
  if (normalizeName(document.getElementById("city-input").value).length === 0) {
    document.getElementById("meteoerror").textContent =
      "You must enter a city name";
    document.getElementById("meteoerror").classList.remove("hidden");
  }
    
  else {
    document.getElementById("meteoerror").classList.remove("hidden");
    const cityData = await getWeatherData(
      document.getElementById("city-input").value,
    );
    if (cityData) {
    const container = document.getElementById("weather-out");

    const weatherCard = document.createElement("div");
    weatherCard.classList.add("weather-card");

    const cityInfo = document.createElement("div");

    const city = document.createElement("strong");
    city.textContent = document.getElementById("city-input").value + ", Maroc";

    const temperature = document.createElement("div");
    temperature.classList.add("temp");
    temperature.textContent = `${cityData.temperature_2m}°C`;

    cityInfo.append(city, temperature);

    const details = document.createElement("div");

    const wind = document.createTextNode(
      `💨 Vent : ${cityData.wind_speed_10m}`,
    );

    const lineBreak = document.createElement("br");

    const precipitation = document.createTextNode(
      `🌧️ Précipitations : ${cityData.precipitation} mm`,
    );

    details.append(wind, lineBreak, precipitation);

    const tip = document.createElement("div");
    tip.classList.add("tip");
    tip.textContent = "✅ Conditions favorables : arrosage normal.";

    weatherCard.append(cityInfo, details, tip);

    container.replaceChildren(weatherCard);
  }
  else {
    return
  }
}
});
