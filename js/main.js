import { getWeatherData } from "./weather.js";
const weatherForm = document.getElementById("weather-form");
const plantsContainer = document.getElementById("grid");
const plantsStatus = document.getElementById("status");
const plantsURL = "http://localhost:3000/plants";
const dialog = document.getElementById("modal");
const form = document.getElementById("plant-form");
const sortInput = document.getElementById("sort");
let catsData = [];
let selectedPlantId = "";

const normalizeName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

weatherForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  document.getElementById("weather-out").innerHTML = "";
  if (normalizeName(document.getElementById("city-input").value).length === 0) {
    document.getElementById("meteoerror").textContent =
      "You must enter a city name";
    document.getElementById("meteoerror").classList.remove("hidden");
  } else {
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
      city.textContent =
        document.getElementById("city-input").value + ", Maroc";

      const temperature = document.createElement("div");
      temperature.classList.add("temp");
      temperature.textContent = `${cityData.temperature_2m}°C`;

      cityInfo.append(city, temperature);

      const details = document.createElement("div");

      const wind = document.createTextNode(
        `💨 Vent : ${cityData.wind_speed_10m} KM/H`,
      );

      const lineBreak = document.createElement("br");

      const precipitation = document.createTextNode(
        `🌧️ Précipitations : ${cityData.precipitation} mm`,
      );

      details.append(wind, lineBreak, precipitation);
const getWeatherAdvice = (temperature, precipitation, wind) => {

    if (precipitation > 0) {
        return "🌧️ Rain detected: reduce outdoor watering.";
    }

    if (temperature >= 30) {
        return "🔥 High temperature: check soil moisture frequently.";
    }

    if (temperature <= 5) {
        return "❄️ Cold weather: protect sensitive plants.";
    }

    if (wind >= 30) {
        return "💨 Strong wind: avoid watering during windy periods.";
    }

    return "🌱 Normal conditions: check soil moisture before watering.";
};
  const advice = getWeatherAdvice(cityData.temperature_2m , cityData.precipitation , cityData.wind_speed_10m)

      const tip = document.createElement("div");
      tip.classList.add("tip");
      tip.textContent = advice;

      weatherCard.append(cityInfo, details, tip);

      container.replaceChildren(weatherCard);
    } else {
      return;
    }
  }
});

const fetchPlants = async (url, options = {}) => {
  try {
    const config = {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    };

    if (options.body !== undefined) {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    const p = document.getElementById("fetch-err");
    p.classList.add("text-red", "text-3xl", "flex", "justify-center", "flex");
    p.textContent =
      "Oops there was something wrong fetching plants data, try again later";
    plantsStatus.appendChild(p);
    console.error(error);
    throw error;
  }
};
let catsAndSearchData = async () => await fetchPlants(plantsURL);
const createCard = (array) => {
  plantsContainer.innerHTML = "";
  array.forEach((element) => {
    const article = document.createElement("article");
    plantsContainer.appendChild(article);
    article.classList.add("flex", "flex-col", "border", "rounded-xl");
    const divone = document.createElement("div");
    divone.classList.add("text-3xl", "grid");
    divone.style.position = "relative";
    const img = document.createElement("img");
    img.src = element.image;
    img.classList.add("image");

    divone.appendChild(img);
    img.style.borderRadius = "12px 12px 0 0";
    const divtwo = document.createElement("div");
    const name = document.createElement("h2");
    const scientificName = document.createElement("p");
    const desc = document.createElement("p");
    const divnum = document.createElement("div");
    const price = document.createElement("p");
    const stock = document.createElement("p");
    const badge = document.createElement("span");
    if (
      Number.isFinite(element.quantity) &&
      element.quantity >= 0 &&
      element.quantity < 5
    ) {
      badge.style.position = "absolute";
      badge.classList.add(
        "text-white",
        "rounded-2xl",
        "text-lg",
        "px-4",
        "font-serif",
      );
      badge.style.backgroundColor = "#b3203f";
      badge.style.left = "10px";
      badge.style.top = "10px";
      badge.textContent = "stock critique";
      stock.style.color = "#b3203f";
      article.style.borderColor = "#b3203f";
      divone.appendChild(badge);
    }
    name.textContent = element.name;
    name.style.fontWeight = "bold";
    scientificName.textContent = element.scientificName;
    scientificName.style.fontWeight = "lighter";
    desc.textContent = `${element.category} , ${element.exposition}`;
    desc.style.fontWeight = "normal";
    price.textContent = `${element.price} MAD`;
    price.style.color = "#b3203f";
    price.style.fontWeight = "bold";
    stock.textContent = `${element.quantity} en stock`;
    divnum.append(price, stock);
    divtwo.classList.add("ml-4");
    divtwo.append(name, scientificName, desc, divnum);
    const divthree = document.createElement("div");
    divthree.classList.add("flex", "justify-around", "mt-2");
    divthree.id = element.id;
    divthree.style.paddingBottom = "12px";
    const editBtn = document.createElement("button");
    const deleteBtn = document.createElement("button");
    editBtn.textContent = "✎ Modifier";
    deleteBtn.textContent = "Supprimer";
    editBtn.classList.add("editbtn");
    deleteBtn.classList.add("deletebtn");
    divthree.append(editBtn, deleteBtn);
    article.append(divone, divtwo, divthree);
  });
};

const createPlantsLoad = async () => {
  const result = await fetchPlants(plantsURL);

  if (!Array.isArray(result)) {
    return;
  }
  if (result.length === 0) {
    const p = document.getElementById("fetch-err");
    p.textContent = "No plants are available";
    p.classList.add("w-96", "text-4xl", "flex", "items-center");
  } else {
    createCard(result);
    catsData = result;
  }
};
createPlantsLoad();

document.getElementById("add-btn").addEventListener("click", () => {
  form.reset();
  dialog.showModal();
  selectedPlantId = "";
});
document.getElementById("cancel-btn").addEventListener("click", () => {
  dialog.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    dialog.close();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let validate = true;
  const validateFunction = () => {
    if (!document.getElementById("name").value.trim()) {
      document.getElementById("nameerr").hidden = false;
      validate = false;
    } else {
      document.getElementById("nameerr").hidden = true;
    }
    if (document.getElementById("category").value === "all") {
      document.getElementById("caterr").hidden = false;
      validate = false;
    } else {
      document.getElementById("caterr").hidden = true;
    }
    if (document.getElementById("expo").value === "all") {
      document.getElementById("expoerr").hidden = false;
      validate = false;
    } else {
      document.getElementById("expoerr").hidden = true;
    }
    if (
      document.getElementById("quantity").value.trim() === "" ||
      !Number.isInteger(Number(document.getElementById("quantity").value)) ||
      !Number.isFinite(Number(document.getElementById("quantity").value))
    ) {
      document.getElementById("quantityerr").hidden = false;
      validate = false;
    } else {
      document.getElementById("quantityerr").hidden = true;
    }
    if (
      document.getElementById("price").value <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(document.getElementById("price").value)
    ) {
      document.getElementById("priceerr").hidden = false;
      validate = false;
    } else {
      document.getElementById("priceerr").hidden = true;
    }

    return validate;
  };
  validateFunction();
  if (validateFunction()) {
    if (!selectedPlantId) {
      const body = {};
      body.id = crypto.randomUUID();
      body.name = document.getElementById("name").value;
      body.scientificName = document.getElementById("scientific").value;
      body.category = document.getElementById("category").value;
      body.exposition = document.getElementById("expo").value;
      body.quantity = document.getElementById("quantity").value;
      body.price = document.getElementById("price").value;
      body.image =
        document.getElementById("image").value ||
        "https://static.thenounproject.com/png/no-image-available-icon-1554490-512.png";
      fetchPlants(plantsURL, { method: "POST", body });
      createPlantsLoad();
      dialog.close();
      form.reset();
    } else {
      const body = {};
      body.id = crypto.randomUUID();
      body.name = document.getElementById("name").value;
      body.scientificName = document.getElementById("scientific").value;
      body.category = document.getElementById("category").value;
      body.exposition = document.getElementById("expo").value;
      body.quantity = document.getElementById("quantity").value;
      body.price = document.getElementById("price").value;
      body.image =
        document.getElementById("image").value ||
        "https://static.thenounproject.com/png/no-image-available-icon-1554490-512.png";
      fetchPlants(`${plantsURL}/${selectedPlantId}`, { method: "PATCH", body });
      createPlantsLoad();
      dialog.close();
      form.reset();
    }
  } else return;
});

document.getElementById("reset-btn").addEventListener("click", () => {
  sortInput.value = "default";
  document.getElementById("search").value = "";
  createPlantsLoad();
});

const stockManagement = async () => {
  const data = await fetchPlants(plantsURL);
  const refs = data.length;
  const totalPrice = data.reduce((a, b) => a + Number(b.price * b.quantity), 0);
  const totalUnits = data.reduce((a, b) => a + Number(b.quantity), 0);
  const totalCrit = data.filter((element) => element.quantity < 5).length;
  document.getElementById("kpi-refs").textContent = refs;
  document.getElementById("kpi-units").textContent = `${totalUnits} Unités`;
  document.getElementById("kpi-value").textContent = `${totalPrice} DH`;
  document.getElementById("kpi-crit").textContent = `${totalCrit} Références`;
};
stockManagement();

const filterPlantsByCategory = (data, category) => {
  if (category === "Toutes") {
    return data;
  } else if (category === "Plante d'intérieur") {
    return data.filter((element) => element.category === "Plante d'intérieur");
  } else if (category === "Aromatique") {
    return data.filter((element) => element.category === "Aromatique");
  } else if (category === "Arbre fruitier") {
    return data.filter((element) => element.category === "Arbre fruitier");
  } else if (category === "Succulente") {
    return data.filter((element) => element.category === "Succulente");
  } else if (category === "Plante ornementale") {
    return data.filter((element) => element.category === "Plante ornementale");
  }
};
const catsFiltering = cats.addEventListener("click", async (e) => {
  const selectedBtn = e.target.closest(".cat");
  if (!selectedBtn) return;
  document
    .querySelectorAll(".cat")
    .forEach((btn) => btn.classList.remove("on"));
  selectedBtn.classList.add("on");

  const selectedCategory = selectedBtn.querySelector(".cat-name").textContent;
  const plantsData = await fetchPlants(plantsURL);
  catsData = filterPlantsByCategory(plantsData, selectedCategory);
  createCard(catsData);
  document.getElementById("search").value = "";
});

const filterPlantsBySearchBar = () => {
  catsAndSearchData = catsData.filter(
    (element) =>
      normalizeName(element.name).includes(
        normalizeName(document.getElementById("search").value),
      ) ||
      normalizeName(element.scientificName).includes(
        normalizeName(document.getElementById("search").value),
      ),
  );
};

const searchFiltering = document
  .getElementById("search")
  .addEventListener("input", () => {
    filterPlantsBySearchBar();
    createCard(catsAndSearchData);
  });

sortInput.addEventListener("change", async () => {
  const data = await catsAndSearchData();
  if (sortInput.value === "name-desc") {
    data.sort((a, b) => b.name.localeCompare(a.name));
    createCard(data);
  } else if (sortInput.value === "name-asc") {
    data.sort((a, b) => a.name.localeCompare(b.name));
    createCard(data);
  } else if (sortInput.value === "price-asc") {
    data.sort((a, b) => a.price - b.price);
    createCard(data);
  } else if (sortInput.value === "price-desc") {
    data.sort((a, b) => b.price - a.price);
    createCard(data);
  } else if (sortInput.value === "price-asc") {
    data.sort((a, b) => a.price - b.price);
    createCard(data);
  } else if (sortInput.value === "qty-asc") {
    data.sort((a, b) => a.quantity - b.quantity);
    createCard(data);
  } else if (sortInput.value === "qty-desc") {
    data.sort((a, b) => b.quantity - a.quantity);
    createCard(data);
  }
});

const FindPlantIndex = (plantsArr, plantId) =>
  plantsArr.findIndex((plant) => plant.id === plantId);

plantsContainer.addEventListener("click", async (e) => {
  const editBtn = e.target.closest(".editbtn");
  if (!editBtn) return;
  const data = await catsAndSearchData();
  const parent = editBtn.parentElement;
  selectedPlantId = parent.id;
  const index = FindPlantIndex(data, selectedPlantId);

  if (index !== -1) {
    dialog.showModal();
    document.getElementById("name").value = data[index].name;
    document.getElementById("scientific").value = data[index].scientificName;
    document.getElementById("category").value = data[index].category;
    document.getElementById("expo").value = data[index].exposition;
    document.getElementById("quantity").value = data[index].quantity;
    document.getElementById("price").value = data[index].price;
    document.getElementById("image").value = data[index].image;
  } else return;
});

plantsContainer.addEventListener("click", async (e) => {
  const deleteBtn = e.target.closest(".deletebtn");
  if (!deleteBtn) return;
  const data = await catsAndSearchData();
  const parent = deleteBtn.parentElement;
  selectedPlantId = parent.id;
  const index = FindPlantIndex(data, selectedPlantId);

  if (index !== -1) {
    if (!confirm("Are you sure you want to delete this plant")) return;
    else {
      fetchPlants(`${plantsURL}/${selectedPlantId}`, { method: "DELETE" });
    }
  } else return;
});
