// API_KEY is loaded from config.js

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

// Search by city
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    getWeatherByCity(city);
});

// Search using Enter key
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        const city = cityInput.value.trim();

        if (city !== "") {
            getWeatherByCity(city);
        }
    }
});

// Current Location button
locationBtn.addEventListener("click", getCurrentLocation);


// Get Weather by City
async function getWeatherByCity(city) {

    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    await fetchWeather(url);
}


// Get Weather using Current Location
function getCurrentLocation() {

    if (!navigator.geolocation) {
        showError("Geolocation is not supported by your browser.");
        return;
    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            const url =
                `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;

            fetchWeather(url);
        },

        (error) => {

            hideLoading();

            if (error.code === error.PERMISSION_DENIED) {
                showError("Location permission was denied. Please allow location access.");
            } else {
                showError("Unable to get your current location. Please try again.");
            }
        }
    );
}


// Fetch Weather Data from API
async function fetchWeather(url) {

    try {

        showLoading();

        const response = await fetch(url);

        if (!response.ok) {

            if (response.status === 404) {
                throw new Error("City not found. Please check the spelling.");
            }

            if (response.status === 401) {
                throw new Error("Invalid API key.");
            }

            throw new Error("Unable to fetch weather data. Please try again.");
        }

        const data = await response.json();

        displayWeather(data);

    } catch (error) {

        showError(error.message);
        document.getElementById("welcomeMessage").style.display = "block";

    } finally {

        hideLoading();
    }
}


// Display Weather Data
function displayWeather(data) {

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("temperature").textContent =
        Math.round(data.main.temp);

    document.getElementById("description").textContent =
        data.weather[0].description;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind").textContent =
        `${data.wind.speed} m/s`;

    // More Details
    document.getElementById("feelsLike").textContent =
        `${Math.round(data.main.feels_like)}°C`;

    // Visibility: API gives meters, convert to kilometers
    document.getElementById("visibility").textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    // Sunrise and Sunset
    document.getElementById("sunrise").textContent =
        formatTime(data.sys.sunrise, data.timezone);

    document.getElementById("sunset").textContent =
        formatTime(data.sys.sunset, data.timezone);

    // Current Date
    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    // Weather Icon
    document.getElementById("weatherIcon").textContent =
        getWeatherIcon(data.weather[0].main);

    // Show weather card
    document.getElementById("weatherCard").style.display = "block";
    document.getElementById("welcomeMessage").style.display = "none";
}


// Format Sunrise and Sunset Time
function formatTime(unixTime, timezoneOffset) {

    const date = new Date((unixTime + timezoneOffset) * 1000);

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC"
    });
}


// Get Weather Emoji Icon
function getWeatherIcon(weather) {

    const icons = {
        Clear: "☀️",
        Clouds: "☁️",
        Rain: "🌧️",
        Drizzle: "🌦️",
        Thunderstorm: "⛈️",
        Snow: "❄️",
        Mist: "🌫️",
        Haze: "🌫️",
        Fog: "🌫️"
    };

    return icons[weather] || "🌤️";
}


// Show Loading
function showLoading() {

    document.getElementById("loading").style.display = "flex";
    document.getElementById("error").style.display = "none";
    document.getElementById("weatherCard").style.display = "none";
    document.getElementById("welcomeMessage").style.display = "none";

    searchBtn.disabled = true;
    locationBtn.disabled = true;
}


// Hide Loading
function hideLoading() {

    document.getElementById("loading").style.display = "none";

    searchBtn.disabled = false;
    locationBtn.disabled = false;
}


// Show Error Message
function showError(message) {

    const error = document.getElementById("error");

    error.textContent = `⚠️ ${message}`;
    error.style.display = "block";
}