const URL = "https://api.open-meteo.com/v1/forecast?";
const SEARCHCITY = "https://geocoding-api.open-meteo.com/v1/search?name=";
const meteoError = document.getElementById("meteoerror");

const getCityData = async (cords) => {
  const latitude = cords.latitude;
  const longitude = cords.longitude;
  try {
    const data = await fetch(
      `${URL}latitude=${latitude}&longitude=${longitude}&current=temperature_2m,is_day,precipitation,wind_speed_10m   `,
    );
    if (!data.ok) {
      throw new Error(`https error ${data.status}`);
    }
    const result = await data.json();
    console.log(result);
    
    return result.current;
  } catch (error) {
    console.error(error);
    meteoError.textContent = "something went wrong , try again";
    meteoError.style.display = "block";
  }
};
export const getWeatherData = async (city) => {
  try {
    const data = await fetch(SEARCHCITY + city + "&countryCode=MA");
    if (!data.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    const result = await data.json();
    
    if (result.results === undefined) {
      meteoError.textContent = `⚠️ Ville introuvable : « ${city} ».`;
      meteoError.style.display = "block"
      return;
    }
    const citydata = result?.results;
    const cords = {};
    cords.latitude = citydata[0].latitude;
    cords.longitude = citydata[0].longitude;
    meteoError.style.display = "none";
    return getCityData(cords);
  } catch (error) {
    console.error(error);
    meteoError.textContent = "something went wrong , try again";
    meteoError.style.display = "block";
  }
};
