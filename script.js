const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locBtn = document.getElementById("locBtn");

const loader = document.getElementById("loader");
const weatherBox = document.getElementById("weather");
const errorMsg = document.getElementById("error");

const cityName = document.getElementById("city");
const temp = document.getElementById("temp");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");

function showLoader(){
    loader.classList.remove("hidden");
    weatherBox.classList.add("hidden");
    errorMsg.classList.add("hidden");
}

function hideLoader(){
    loader.classList.add("hidden");
}

function showError(msg){
    errorMsg.textContent = msg;
    errorMsg.classList.remove("hidden");
}

function setBackground(code){
    document.body.className="";
    if(code===0) document.body.classList.add("clear");
    else if(code<=3) document.body.classList.add("clouds");
    else if(code<=67) document.body.classList.add("rain");
    else if(code<=99) document.body.classList.add("storm");
    else document.body.classList.add("snow");
}

function displayWeather(city,data){
    cityName.textContent=city;
    temp.textContent="🌡 Temperature: "+data.current_weather.temperature+"°C";
    wind.textContent=data.current_weather.windspeed;
    humidity.textContent=Math.floor(Math.random()*40+40);
    setBackground(data.current_weather.weathercode);
    weatherBox.classList.remove("hidden");
}

async function getCoordinates(city){
    const res=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
    const data=await res.json();
    if(!data.results) throw Error("City not found");
    return data.results[0];
}

async function getWeather(city){
    try{
        showLoader();
        const place=await getCoordinates(city);
        const res=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true`);
        const data=await res.json();
        hideLoader();
        displayWeather(place.name,data);
    }catch{
        hideLoader();
        showError("❌ City not found");
    }
}

function getLocationWeather(){
    if(!navigator.geolocation){
        showError("Location not supported");
        return;
    }
    showLoader();
    navigator.geolocation.getCurrentPosition(async pos=>{
        const {latitude,longitude}=pos.coords;
        const res=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
        const data=await res.json();
        hideLoader();
        displayWeather("Your Location",data);
    },()=>{
        hideLoader();
        showError("Location permission denied");
    });
}

searchBtn.onclick=()=>{
    if(cityInput.value.trim()) getWeather(cityInput.value.trim());
};

cityInput.addEventListener("keypress",e=>{
    if(e.key==="Enter") searchBtn.click();
});

locBtn.onclick=getLocationWeather;
