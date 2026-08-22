const API =
    "https://api.open-meteo.com/v1/forecast";

const GEO_API =
    "https://geocoding-api.open-meteo.com/v1/search";

let currentLocation = {

    latitude: 18.5204,

    longitude: 73.8567,

    name: "Pune",

    country: "India"
};


const $ = id =>
    document.getElementById(id);

const weatherCodes = {

0: ["Clear sky", "☀️"],

1: ["Mainly clear", "🌤️"],

2: ["Partly cloudy", "⛅"],

3: ["Overcast", "☁️"],

45: ["Fog", "🌫️"],

48: ["Depositing rime fog", "🌫️"],

51: ["Light drizzle", "🌦️"],

53: ["Drizzle", "🌦️"],

55: ["Heavy drizzle", "🌧️"],

56: ["Freezing drizzle", "🌧️"],

57: ["Heavy freezing drizzle", "🌧️"],

61: ["Light rain", "🌦️"],

63: ["Moderate rain", "🌧️"],

65: ["Heavy rain", "🌧️"],

66: ["Freezing rain", "🌧️"],

67: ["Heavy freezing rain", "🌧️"],

71: ["Light snow", "🌨️"],

73: ["Snow", "❄️"],

75: ["Heavy snow", "❄️"],

77: ["Snow grains", "❄️"],

80: ["Light showers", "🌦️"],

81: ["Showers", "🌧️"],

82: ["Heavy showers", "⛈️"],

85: ["Snow showers", "🌨️"],

86: ["Heavy snow showers", "❄️"],

95: ["Thunderstorm", "⛈️"],

96: ["Thunderstorm + hail", "⛈️"],

99: ["Heavy thunderstorm", "⛈️"]
};


function showLoading(show) {

    $("loading").style.display =
    show ? "flex" : "none";
}


function showError(message) {

    $("error").textContent = message;

    $("error").style.display = "block";


    setTimeout(() => {

    $("error").style.display = "none";

    }, 5000);
}


function formatTime(time) {

    if (!time) {

    return "--:--";
    }


    return new Date(time).toLocaleTimeString(
    [],
    {
    hour: "2-digit",
    minute: "2-digit"
    }
    );
}


function formatDate(date) {

    return new Date(date).toLocaleDateString(
    [],
    {
    weekday: "long",
    month: "long",
    day: "numeric"
    }
    );
}

function getWeatherInfo(code) {

return (
weatherCodes[code] ||
["Unknown", "🌤️"]
);
}


async function searchCity(city) {

if (!city.trim()) {

return;
}


showLoading(true);


try {

const response = await fetch(

`${GEO_API}?name=${encodeURIComponent(city)}` +
`&count=1&language=en&format=json`

);


const data =
await response.json();


if (
!data.results ||
data.results.length === 0
) {

throw new Error(
"City not found."
);
}

const result =
data.results[0];


currentLocation = {

latitude:
result.latitude,

longitude:
result.longitude,

name:
result.name,

country:
result.country
};

await getWeather();


} catch (error) {

showError(
error.message ||
"Unable to find city."
);


} finally {

showLoading(false);
}
}


async function getWeather() {

showLoading(true);


try {

const url =

`${API}?latitude=${currentLocation.latitude}` +

`&longitude=${currentLocation.longitude}` +

`&current=` +

`temperature_2m,` +

`relative_humidity_2m,` +

`apparent_temperature,` +

`weather_code,` +

`wind_speed_10m` +

`&daily=` +

`weather_code,` +

`temperature_2m_max,` +

`temperature_2m_min,` +

`precipitation_probability_max,` +

`sunrise,` + 

`sunset` +

`&timezone=auto`;


const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Weather service unavailable."
            );
        }


        const data =
            await response.json();


        updateCurrentWeather(data);

        updateForecast(data);


        $("updated").textContent =
            "Updated just now";


    } catch (error) {

        showError(
            error.message ||
            "Unable to load weather."
        );


    } finally {

        showLoading(false);
    }
}


// ==========================================
// UPDATE CURRENT WEATHER
// ==========================================

function updateCurrentWeather(data) {        

    const current =
        data.current;

    const daily =
        data.daily;


    const [
        condition,
        icon
    ] =
        getWeatherInfo(
            current.weather_code
        );


    $("locationName").innerHTML =

        `<strong>${currentLocation.name}</strong>` +

        (
            currentLocation.country
                ? `, ${currentLocation.country}`
                : ""
        );


    $("temperature").textContent =

        Math.round(
            current.temperature_2m
        );


    $("feelsLike").textContent =

        `${Math.round(
            current.apparent_temperature
        )}°`;


    $("condition").textContent =
        condition;


    $("weatherIcon").textContent =
        icon;


    $("humidity").textContent =

        `${current.relative_humidity_2m}%`;


    $("wind").textContent =

        `${Math.round(
            current.wind_speed_10m
        )} km/h`;


    $("sunrise").textContent =

        formatTime(
            daily.sunrise[0]
        );


    $("sunset").textContent =

        formatTime(
            daily.sunset[0]
        );


    $("currentDate").textContent =

        formatDate(
            new Date()
        );


    updateBackground(
        current.weather_code
    );
}


// ==========================================
// UPDATE 7-DAY FORECAST
// ==========================================

function updateForecast(data) {

    const daily =
        data.daily;


    $("forecast").innerHTML = "";


    for (
        let i = 0;
        i < 7;
        i++
    ) {

        const date =
            new Date(
                daily.time[i]
            );


        const dayName =

            i === 0

                ? "Today"

                : date.toLocaleDateString(
                    [],
                    {
                        weekday: "short"
                    }
                );


        const [
            condition,
            icon
        ] =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const rain =

            daily
                .precipitation_probability_max[i]
                ?? 0;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "day";


        card.innerHTML = `

            <div class="day-name">
                ${dayName}
            </div>

            <div class="day-icon">
                ${icon}
            </div>

            <div class="rain">
                💧 ${rain}% rain
            </div>

            <div class="temps">

                <span class="max">
                    ${Math.round(
                        daily.temperature_2m_max[i]
                    )}°
                </span>

                <span class="min">
                    ${Math.round(
                        daily.temperature_2m_min[i]
                    )}°
                </span>

            </div>
        `;


        card.title =
            condition;


        $("forecast")
            .appendChild(card);
    }
}


// ==========================================
// CHANGE BACKGROUND
// ==========================================

function updateBackground(code) {


    // Thunderstorm

    if (code >= 95) {

        document.body.style.background =

            "radial-gradient(" +
            "circle at 20% 20%, " +
            "#596b9d, transparent 30%), " +

            "linear-gradient(" +
            "135deg,#111827,#28364d)";


    }


    // Rain

    else if (code >= 51) {

        document.body.style.background =

            "radial-gradient(" +
            "circle at 15% 15%, " +
            "#527a9c, transparent 30%), " +

            "linear-gradient(" +
            "135deg,#172b3b,#263f52)";


    }


    // Clear weather

    else if (code <= 1) {

        document.body.style.background =

            "radial-gradient(" +
            "circle at 15% 15%, " +
            "#ffb84d, transparent 28%), " +

            "radial-gradient(" +
            "circle at 85% 20%, " +
            "#8e7cff, transparent 32%), " +

            "linear-gradient(" +
            "135deg,#182755,#252d67)";


    }


    // Cloudy

    else {

        document.body.style.background =

            "radial-gradient(" +
            "circle at 15% 15%, " +
            "#65a7ff, transparent 30%), " +

            "radial-gradient(" +
            "circle at 85% 25%, " +
            "#7c5cff, transparent 32%), " +

            "linear-gradient(" +
            "135deg,#101b3c,#1b2853)";
    }
}


// ==========================================
// USE MY LOCATION
// ==========================================

function useMyLocation() {


    if (!navigator.geolocation) {

        showError(
            "Geolocation is not supported " +
            "by this browser."
        );

        return;
    }


    showLoading(true);


    navigator.geolocation.getCurrentPosition(

        async position => {


            currentLocation = {

                latitude:
                    position.coords.latitude,

                longitude:
                    position.coords.longitude,

                name:
                    "My Location",

                country:
                    ""
            };


            await getWeather();
        },


        error => {

            showLoading(false);


            showError(
                "Location permission was denied. " +
                "Search for your city instead."
            );
        },


        {

            enableHighAccuracy:
                true,

            timeout:
                10000,

            maximumAge:
                300000
        }
    );
}


// ==========================================
// SEARCH BUTTON
// ==========================================

$("searchBtn")
    .addEventListener(
        "click",
        () => {

            searchCity(
                $("cityInput").value
            );

        }
    );


// ==========================================
// ENTER KEY SEARCH
// ==========================================

$("cityInput")
    .addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter"
            ) {

                searchCity(
                    $("cityInput").value
                );
            }

        }
    );


// ==========================================
// LOCATION BUTTON
// ==========================================

$("locationBtn")
    .addEventListener(
        "click",
        useMyLocation
    );


// ==========================================
// REFRESH BUTTON
// ==========================================

$("refreshBtn")
    .addEventListener(
        "click",
        getWeather
    );


// ==========================================
// INITIAL WEATHER
// ==========================================

getWeather();