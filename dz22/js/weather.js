import { $, request, setup, setBackground, iconHTML } from './common.js';
async function getWeather(city) { return await request('weather', city); }
function renderWeather(data) {
  setBackground(data.weather[0].main);
  const box = $('weather');
  box.innerHTML = `<h2 id="place"></h2>${iconHTML(data.weather[0].icon)}<div class="temp">${Math.round(data.main.temp)}°C</div><p id="description"></p><p>Відчувається як: ${Math.round(data.main.feels_like)}°C</p><p>Вологість: ${data.main.humidity}%</p><p>Вітер: ${data.wind.speed} м/с</p><p>Тиск: ${data.main.pressure} гПа</p>`;
  $('place').textContent = `${data.name}, ${data.sys.country}`;
  $('description').textContent = data.weather[0].description;
}
setup(async city => { const data = await getWeather(city); renderWeather(data); });
