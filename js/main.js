import { getWeatherData } from "./weather.js";
const weatherForm = document.getElementById("weather-form");
const plantsContainer = document.getElementById("grid");
const plantsStatus = document.getElementById("status");
const plantsURL = "http://localhost:3000/plants";
const dialog = document.getElementById("modal");
const form = document.getElementById("plant-form");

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
    const p = document.createElement("p");
    p.classList.add("text-red", "text-3xl", "flex", "justify-center");
    p.textContent =
      "Oops there was something wrong fetching plants data, try again later";
    plantsStatus.appendChild(p);
    console.error(error);
    throw error
  }
};
const createCard = (array) => {
  plantsContainer.innerHTML = "";
  array.forEach((element) => {
    const article = document.createElement("article");
    plantsContainer.appendChild(article);
    article.classList.add(
      "flex",
      "flex-col",
      "border",
      "rounded-xl",
      "overflow-hidden",
    );
    const divone = document.createElement("div");
    divone.classList.add("text-3xl", "grid");
    divone.style.position = "relative";
    const img = document.createElement("img");
    img.src = element.image;

    divone.appendChild(img);
    img.style.width = "350px";
    img.style.height = "200px";
    img.style.objectFit = "cover";
    img.style.borderRadius = "12px 12px 0 0";
    const divtwo = document.createElement("div");
    const name = document.createElement("h2");
    const scientificName = document.createElement("p");
    const desc = document.createElement("p");
    const divnum = document.createElement("div");
    const price = document.createElement("p");
    const stock = document.createElement("p");
    const badge = document.createElement("span");
    if (Number.isFinite(element.quantity) && element.quantity >= 0 && element.quantity < 5) {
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
  if (!Array.isArray(result)) return;
  createCard(result);
};
createPlantsLoad();

document.getElementById("add-btn").addEventListener("click", () => {
  dialog.showModal();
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
  const validateFunction = () => {
    if (!document.getElementById("name").value.trim()) {
      document.getElementById("nameerr").hidden = false;
      return false;
    } else {
      document.getElementById("nameerr").hidden = true;
    }
    if (document.getElementById("category").value === "all") {
      document.getElementById("caterr").hidden = false;
      return false;
    } else {
      document.getElementById("caterr").hidden = true;
    }
    if (document.getElementById("expo").value === "all") {
      document.getElementById("expoerr").hidden = false;
      return false;
    } else {
      document.getElementById("expoerr").hidden = true;
    }
    if (
      document.getElementById("quantity").value.trim() === "" ||
      !Number.isInteger(Number(document.getElementById("quantity").value)) ||
      !Number.isFinite(Number(document.getElementById("quantity").value))
    ) {
      document.getElementById("quantityerr").hidden = false;
      return false;
    } else {
      document.getElementById("quantityerr").hidden = true;
    }
    if (
      document.getElementById("price").value <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(document.getElementById("price").value)
    ) {
      document.getElementById("priceerr").hidden = false;
      return false;
    } else {
      document.getElementById("priceerr").hidden = true;
    }

    return true;
  };
  validateFunction();
  if (validateFunction()) {
    const body = {};
    body.id = crypto.randomUUID();
    body.name = document.getElementById("name").value;
    body.scientificName = document.getElementById("scientific").value;
    body.category = document.getElementById("category").value;
    body.exposition = document.getElementById("expo").value;
    body.quantity = document.getElementById("quantity").value;
    body.price = document.getElementById("price").value;
    body.image = document.getElementById("image").value || "";
    fetchPlants(plantsURL, { method: "POST", body });
    createPlantsLoad();
    dialog.close();
    form.reset();
  }
});

const searchFunction = document.getElementById("search").addEventListener("input", async () => {
  const plantsData = await fetchPlants(plantsURL);
  const searchedPlants = plantsData.filter((element) => 
    normalizeName(element.name).includes(
      normalizeName(document.getElementById("search").value)) || 
      normalizeName(element.scientificName).includes(
      normalizeName(document.getElementById("search").value))
  );
  createCard(searchedPlants);
});


