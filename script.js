
/* =========================================
   1. WEATHER APP
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       2. HTML ELEMENTS
    ===================================== */

    const searchForm = document.querySelector(".search");
    const searchInput = document.querySelector("#location");

    const cityElement = document.querySelector(".topbar__city");
    const topbarTemperature = document.querySelector(".topbar__temperature");

    const temperatureElement = document.querySelector("#temperature");
    const locationElement = document.querySelector("#current-location");
    const feelsLikeElement = document.querySelector("#feels-like");

    const dateElement = document.querySelector("#current-date");
    const timeElement = document.querySelector("#current-time");

    const pressureElement = document.querySelector("#pressure");
    const humidityElement = document.querySelector("#humidity");
    const windSpeedElement = document.querySelector("#wind-speed");

    const windCard = document.querySelector("#wind-speed-card");

    const rainChance = document.querySelector("#rain-chance");
    const rainStatus = document.querySelector("#rain-status");

    const uvIndex = document.querySelector("#uv-index");
    const uvStatus = document.querySelector("#uv-status");

    const cloudCover = document.querySelector("#cloud-cover");
    const cloudStatus = document.querySelector("#cloud-status");

    const themeButton = document.querySelector(".topbar__theme-toggle");


    /* =====================================
       3. WEATHER CONDITIONS
    ===================================== */

    function getWeatherInfo(code, isDay = true) {

        if (code === 0) {
            return {
                description: isDay ? "Clear sky" : "Clear night",
                icon: isDay ? "fa-sun" : "fa-moon",
                type: isDay ? "sun" : "night"
            };
        }

        if (code === 1 || code === 2) {
            return {
                description: "Partly cloudy",
                icon: isDay ? "fa-cloud-sun" : "fa-cloud-moon",
                type: "partly-cloudy"
            };
        }

        if (code === 3) {
            return {
                description: "Cloudy",
                icon: "fa-cloud",
                type: "cloud"
            };
        }

        if (code === 45 || code === 48) {
            return {
                description: "Foggy",
                icon: "fa-smog",
                type: "cloud"
            };
        }

        if (code >= 51 && code <= 67) {
            return {
                description: "Rain",
                icon: "fa-cloud-rain",
                type: "rain"
            };
        }

        if (code >= 71 && code <= 77) {
            return {
                description: "Snow",
                icon: "fa-snowflake",
                type: "snow"
            };
        }

        if (code >= 80 && code <= 82) {
            return {
                description: "Rain showers",
                icon: "fa-cloud-showers-heavy",
                type: "rain"
            };
        }

        if (code >= 85 && code <= 86) {
            return {
                description: "Snow showers",
                icon: "fa-snowflake",
                type: "snow"
            };
        }

        if (code >= 95) {
            return {
                description: "Thunderstorm",
                icon: "fa-cloud-bolt",
                type: "storm"
            };
        }

        return {
            description: "Unknown",
            icon: "fa-cloud",
            type: "cloud"
        };
    }


    /* =====================================
       4. SEARCH FOR A CITY
    ===================================== */

    async function searchCity(city) {

        try {

            const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to search for this city.");
            }

            const data = await response.json();

            if (!data.results || data.results.length === 0) {
                throw new Error("City not found. Try another location.");
            }

            const place = data.results[0];

            await getWeather(place);

        } catch (error) {

            alert(error.message);
            console.error(error);

        }
    }


    /* =====================================
       5. GET WEATHER DATA
    ===================================== */

    async function getWeather(place) {

        try {

            const parameters = new URLSearchParams({

                latitude: place.latitude,
                longitude: place.longitude,

                current: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "is_day",
                    "precipitation",
                    "weather_code",
                    "cloud_cover",
                    "pressure_msl",
                    "wind_speed_10m"
                ].join(","),

                hourly: [
                    "temperature_2m",
                    "precipitation_probability",
                    "uv_index",
                    "weather_code",
                    "is_day"
                ].join(","),

                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min"
                ].join(","),

                timezone: "auto",
                forecast_days: "7"

            });

            const url = `https://api.open-meteo.com/v1/forecast?${parameters}`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to retrieve weather data.");
            }

            const data = await response.json();

            updateDashboard(data, place);

        } catch (error) {

            alert(error.message);
            console.error(error);

        }
    }


    /* =====================================
       6. UPDATE THE DASHBOARD
    ===================================== */

    function updateDashboard(data, place) {

        const current = data.current;
        const hourly = data.hourly;
        const daily = data.daily;

        const city = place.name;
        const country = place.country;

        const temperature = Math.round(current.temperature_2m);
        const feelsLike = Math.round(current.apparent_temperature);

        const wind = Math.round(current.wind_speed_10m);
        const humidity = current.relative_humidity_2m;
        const pressure = Math.round(current.pressure_msl);

        const clouds = current.cloud_cover;

        const currentHour = hourly.time.findIndex(time =>
            time.slice(0, 13) === current.time.slice(0, 13)
        );

        const forecastHour = currentHour >= 0 ? currentHour : 0;

        const rain = hourly.precipitation_probability[forecastHour] ?? 0;
        const uv = hourly.uv_index[forecastHour] ?? 0;

        // Location
        cityElement.textContent = city;
        locationElement.textContent = `${city}, ${country}`;

        // Temperature
        temperatureElement.textContent = `${temperature}° C`;
        topbarTemperature.textContent = `${temperature}°`;
        feelsLikeElement.textContent = `${feelsLike}° C`;

        // Measurements
        pressureElement.textContent = `${pressure} hPa`;
        humidityElement.textContent = `${humidity}%`;
        windSpeedElement.textContent = `${wind} km/h`;
        windCard.textContent = `${wind} km/h`;

        // Weather cards
        rainChance.textContent = `${rain}%`;
        rainStatus.textContent = getRainStatus(rain);

        uvIndex.textContent = uv.toFixed(1);
        uvStatus.textContent = getUVStatus(uv);

        cloudCover.textContent = `${clouds}%`;
        cloudStatus.textContent = getCloudStatus(clouds);

        // Real current date and time in searched city's timezone
        updateDateTime(data.timezone);

        // Main weather icon
        updateMainWeatherIcon(current.weather_code, current.is_day);

        // Forecasts
        updatePeriodForecast(hourly, forecastHour);
        updateHourlyForecast(hourly, forecastHour);
        updateDailyForecast(daily);

        // Temperature chart
        updateTemperatureChart(hourly, forecastHour);

    }


    /* =====================================
       7. WEATHER CARD STATUS
    ===================================== */

    function getRainStatus(value) {

        if (value < 30) return "Low";
        if (value < 60) return "Moderate";

        return "High";
    }


    function getUVStatus(value) {

        if (value < 3) return "Low";
        if (value < 6) return "Moderate";
        if (value < 8) return "High";

        return "Very high";
    }


    function getCloudStatus(value) {

        if (value < 30) return "Low";
        if (value < 70) return "Moderate";

        return "High";
    }


    /* =====================================
       8. DATE AND TIME
    ===================================== */

    function updateDateTime(timezone) {

        const now = new Date();

        dateElement.textContent = now.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: timezone
        });

        timeElement.textContent = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: timezone
        });

    }


    /* =====================================
       9. MAIN WEATHER ICON
    ===================================== */

    function updateMainWeatherIcon(code, isDay) {

        const container = document.querySelector(
            ".weather-overview__icon"
        );

        const weather = getWeatherInfo(code, Boolean(isDay));

        container.innerHTML = `
            <i class="fa-solid ${weather.icon} weather-overview__sun"></i>
        `;

    }


    /* =====================================
       10. MORNING / AFTERNOON / EVENING / NIGHT
    ===================================== */

    function updatePeriodForecast(hourly, currentHour) {

        const periods = [
            { hour: 9, element: "#morning-temperature" },
            { hour: 14, element: "#afternoon-temperature" },
            { hour: 18, element: "#evening-temperature" },
            { hour: 23, element: "#night-temperature" }
        ];

        periods.forEach(period => {

            const index = hourly.time.findIndex((time, i) => {

                const hour = Number(time.slice(11, 13));

                return i >= currentHour && hour >= period.hour;

            });

            const forecastIndex = index === -1
                ? Math.min(currentHour, hourly.temperature_2m.length - 1)
                : index;

            const value = Math.round(
                hourly.temperature_2m[forecastIndex]
            );

            document.querySelector(period.element).textContent =
                `${value}° C`;

        });

    }


    /* =====================================
       11. HOURLY FORECAST
    ===================================== */

    function updateHourlyForecast(hourly, currentHour) {

        const cards = document.querySelectorAll(".hour-card");

        cards.forEach((card, index) => {

            const forecastIndex = Math.min(
                currentHour + (index * 3),
                hourly.time.length - 1
            );

            const time = hourly.time[forecastIndex];
            const temperature = Math.round(
                hourly.temperature_2m[forecastIndex]
            );

            const code = hourly.weather_code[forecastIndex];
            const isDay = hourly.is_day[forecastIndex];

            const weather = getWeatherInfo(code, Boolean(isDay));

            const hour = Number(time.slice(11, 13));

            const formattedHour = new Date(
                2026, 0, 1, hour
            ).toLocaleTimeString("en-US", {
                hour: "numeric",
                hour12: true
            });

            card.querySelector(".hour-card__time").textContent =
                index === 0 ? "Now" : formattedHour;

            card.querySelector(".hour-card__temperature").textContent =
                `${temperature}° C`;

            const icon = card.querySelector(".hour-card__icon");

            icon.className =
                `fa-solid ${weather.icon} hour-card__icon hour-card__icon--${weather.type}`;

        });

    }


    /* =====================================
       12. DAILY FORECAST
    ===================================== */

    function updateDailyForecast(daily) {

        const cards = document.querySelectorAll(".day-forecast");

        cards.forEach((card, index) => {

            const forecastIndex = index + 1;

            if (forecastIndex >= daily.time.length) return;

            const dateString = daily.time[forecastIndex];

            const [year, month, day] = dateString.split("-").map(Number);

            const date = new Date(year, month - 1, day);

            const dayName = date.toLocaleDateString("en-US", {
                weekday: "long"
            });

            const formattedDate = date.toLocaleDateString("en-US", {
                day: "numeric",
                month: "short"
            });

            const temperature = Math.round(
                daily.temperature_2m_max[forecastIndex]
            );

            const weather = getWeatherInfo(
                daily.weather_code[forecastIndex]
            );

            card.querySelector(".day-forecast__day").textContent =
                index === 0 ? "Tomorrow" : dayName;

            card.querySelector(".day-forecast__date").textContent =
                formattedDate;

            card.querySelector(".day-forecast__temperature").textContent =
                `${temperature}° C`;

            const icon = card.querySelector(".day-forecast__icon");

            icon.className =
                `fa-solid ${weather.icon} day-forecast__icon day-forecast__icon--${weather.type}`;

        });

    }


    /* =====================================
       13. TEMPERATURE CHART
    ===================================== */

    function updateTemperatureChart(hourly, currentHour) {

        const chart = document.querySelector(
            ".weather-overview__chart svg"
        );

        const temperatures = hourly.temperature_2m.slice(
            currentHour,
            currentHour + 24
        );

        if (temperatures.length < 2) return;

        const min = Math.min(...temperatures) - 2;
        const max = Math.max(...temperatures) + 2;

        const points = temperatures.map((temperature, index) => {

            const x = 5 + (
                index / (temperatures.length - 1)
            ) * 270;

            const y = 125 - (
                (temperature - min) / (max - min)
            ) * 105;

            return {
                x: Number(x.toFixed(2)),
                y: Number(y.toFixed(2))
            };

        });

        const linePath = points.map((point, index) => {

            return `${index === 0 ? "M" : "L"}${point.x} ${point.y}`;

        }).join(" ");

        const areaPath =
            `${linePath} L275 145 L5 145 Z`;

        const area = chart.querySelector(
            'path[fill="url(#temperature-gradient)"]'
        );

        const line = chart.querySelector(
            'path[stroke="#aaa0e8"]'
        );

        if (area) area.setAttribute("d", areaPath);
        if (line) line.setAttribute("d", linePath);

        const circles = chart.querySelectorAll("circle");

        circles.forEach((circle, index) => {

            const pointIndex = Math.round(
                index * (points.length - 1) / (circles.length - 1)
            );

            const point = points[pointIndex];

            if (!point) return;

            circle.setAttribute("cx", point.x);
            circle.setAttribute("cy", point.y);

        });

    }


    /* =====================================
       14. SEARCH FORM EVENT
    ===================================== */

    searchForm.addEventListener("submit", event => {

        event.preventDefault();

        const city = searchInput.value.trim();

        if (!city) {
            alert("Please enter a city name.");
            return;
        }

        searchCity(city);

    });


    /* =====================================
       15. DARK / LIGHT THEME
    ===================================== */

    themeButton.addEventListener("click", () => {

        document.body.classList.toggle("light-theme");

        const isLight = document.body.classList.contains("light-theme");

        themeButton.querySelector("span:first-child").textContent =
            isLight ? "Light" : "Dark";

        const icon = themeButton.querySelector(".topbar__theme-icon i");

        icon.className = isLight
            ? "fa-regular fa-sun"
            : "fa-regular fa-moon";

    });


    /* =====================================
       16. INITIAL WEATHER
    ===================================== */

    searchCity("New York");

});
