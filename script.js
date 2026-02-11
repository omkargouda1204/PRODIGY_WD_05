// API Configuration
// IMPORTANT: Replace 'YOUR_API_KEY_HERE' with your actual OpenWeatherMap API key
// Get your free API key from: https://openweathermap.org/api
const API_KEY = '75ca335a35d9e54a6ca605f83a91e7d5';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const weatherDisplay = document.getElementById('weatherDisplay');

// Weather data elements
const cityText = document.getElementById('cityText');
const dateTime = document.getElementById('dateTime');
const weatherIcon = document.getElementById('weatherIcon');
const temp = document.getElementById('temp');
const weatherDescription = document.getElementById('weatherDescription');
const feelsLike = document.getElementById('feelsLike');
const minTemp = document.getElementById('minTemp');
const maxTemp = document.getElementById('maxTemp');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const cloudiness = document.getElementById('cloudiness');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');

// Temperature unit toggle
const celsiusBtn = document.getElementById('celsius');
const fahrenheitBtn = document.getElementById('fahrenheit');

// State
let currentTempCelsius = 0;
let isCelsius = true;

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherByCity(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherByCity(city);
        }
    }
});

locationBtn.addEventListener('click', getCurrentLocation);

celsiusBtn.addEventListener('click', () => {
    if (!isCelsius) {
        isCelsius = true;
        updateTemperatureDisplay();
    }
});

fahrenheitBtn.addEventListener('click', () => {
    if (isCelsius) {
        isCelsius = false;
        updateTemperatureDisplay();
    }
});

// Get weather by city name
async function getWeatherByCity(city) {
    try {
        showLoading();
        hideError();
        hideWeather();
        
        const url = `${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found. Please check the spelling and try again.');
            } else if (response.status === 401) {
                throw new Error('Invalid API key. Please add your OpenWeatherMap API key to script.js');
            } else {
                throw new Error('Unable to fetch weather data. Please try again later.');
            }
        }
        
        const data = await response.json();
        displayWeather(data);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// Get weather by coordinates
async function getWeatherByCoordinates(lat, lon) {
    try {
        showLoading();
        hideError();
        hideWeather();
        
        const url = `${API_BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Invalid API key. Please add your OpenWeatherMap API key to script.js');
            } else {
                throw new Error('Unable to fetch weather data. Please try again later.');
            }
        }
        
        const data = await response.json();
        displayWeather(data);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// Get current location
function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        hideError();
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                getWeatherByCoordinates(latitude, longitude);
            },
            (error) => {
                hideLoading();
                let errorMsg = 'Unable to get your location. ';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMsg += 'Please enable location access in your browser settings.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMsg += 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMsg += 'Location request timed out.';
                        break;
                    default:
                        errorMsg += 'An unknown error occurred.';
                }
                
                showError(errorMsg);
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

// Display weather data
function displayWeather(data) {
    // Store temperature in Celsius
    currentTempCelsius = data.main.temp;
    
    // Location and date
    cityText.textContent = `${data.name}, ${data.sys.country}`;
    dateTime.textContent = formatDateTime(new Date());
    
    // Weather icon
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    // Temperature
    updateTemperatureDisplay();
    
    // Weather description
    weatherDescription.textContent = data.weather[0].description;
    
    // Feels like
    const feelsLikeTemp = isCelsius ? 
        Math.round(data.main.feels_like) : 
        Math.round(celsiusToFahrenheit(data.main.feels_like));
    feelsLike.textContent = feelsLikeTemp;
    
    // Min/Max temperature
    minTemp.textContent = Math.round(data.main.temp_min);
    maxTemp.textContent = Math.round(data.main.temp_max);
    
    // Humidity
    humidity.textContent = data.main.humidity;
    
    // Wind speed (convert m/s to km/h)
    windSpeed.textContent = (data.wind.speed * 3.6).toFixed(1);
    
    // Pressure
    pressure.textContent = data.main.pressure;
    
    // Visibility (convert meters to kilometers)
    visibility.textContent = (data.visibility / 1000).toFixed(1);
    
    // Cloudiness
    cloudiness.textContent = data.clouds.all;
    
    // Sunrise and sunset
    sunrise.textContent = formatTime(new Date(data.sys.sunrise * 1000));
    sunset.textContent = formatTime(new Date(data.sys.sunset * 1000));
    
    // Show weather display
    showWeather();
    
    // Clear input
    cityInput.value = '';
}

// Update temperature display based on selected unit
function updateTemperatureDisplay() {
    if (isCelsius) {
        temp.textContent = Math.round(currentTempCelsius);
        celsiusBtn.classList.add('active');
        fahrenheitBtn.classList.remove('active');
    } else {
        temp.textContent = Math.round(celsiusToFahrenheit(currentTempCelsius));
        celsiusBtn.classList.remove('active');
        fahrenheitBtn.classList.add('active');
    }
}

// Convert Celsius to Fahrenheit
function celsiusToFahrenheit(celsius) {
    return (celsius * 9/5) + 32;
}

// Format date and time
function formatDateTime(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

// Format time
function formatTime(date) {
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true
    });
}

// UI Helper Functions
function showLoading() {
    loading.classList.add('active');
}

function hideLoading() {
    loading.classList.remove('active');
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.add('active');
}

function hideError() {
    errorMessage.classList.remove('active');
}

function showWeather() {
    weatherDisplay.classList.add('active');
}

function hideWeather() {
    weatherDisplay.classList.remove('active');
}

// Initialize app with default city
window.addEventListener('load', () => {
    // You can set a default city here or leave it empty
    // getWeatherByCity('London');
    
    // Check if API key is set
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key to script.js to use this app. Get your free API key from https://openweathermap.org/api');
    }
});

// Add background animation based on weather conditions
function updateBackground(weatherCondition) {
    const body = document.body;
    
    // Remove existing weather classes
    body.className = '';
    
    // Add class based on weather condition
    const condition = weatherCondition.toLowerCase();
    
    if (condition.includes('clear')) {
        body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    } else if (condition.includes('cloud')) {
        body.style.background = 'linear-gradient(135deg, #757f9a 0%, #d7dde8 100%)';
    } else if (condition.includes('rain') || condition.includes('drizzle')) {
        body.style.background = 'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)';
    } else if (condition.includes('thunder')) {
        body.style.background = 'linear-gradient(135deg, #2c3e50 0%, #000000 100%)';
    } else if (condition.includes('snow')) {
        body.style.background = 'linear-gradient(135deg, #e6dada 0%, #274046 100%)';
    } else if (condition.includes('mist') || condition.includes('fog')) {
        body.style.background = 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)';
    }
}

// Modify displayWeather to update background
const originalDisplayWeather = displayWeather;
displayWeather = function(data) {
    originalDisplayWeather(data);
    updateBackground(data.weather[0].main);
};
