import { API_KEY, BASE_URL } from './config.js';
export const $ = id => document.getElementById(id);
export function showError(message = '') { $('error').textContent = message; }
export async function request(endpoint, city) {
  if (!API_KEY || API_KEY === 'ВАШ_КЛЮЧ') throw new Error('Вставте API-ключ у файл js/config.js.');
  let response;
  try {
    response = await fetch(`${BASE_URL}/${endpoint}?q=${encodeURIComponent(city)}&units=metric&lang=ua&appid=${encodeURIComponent(API_KEY)}`);
  } catch { throw new Error('Немає інтернету або стався збій мережі.'); }
  if (!response.ok) {
    if (response.status === 404) throw new Error('Місто не знайдено.');
    if (response.status === 401) throw new Error('Невірний або ще не активований API-ключ.');
    throw new Error('Помилка сервера. Спробуйте ще раз.');
  }
  return await response.json();
}
export function setBackground(main) {
  document.body.className = ({Clear:'clear', Clouds:'clouds', Rain:'rain', Drizzle:'rain', Thunderstorm:'rain', Snow:'snow'})[main] || '';
}
export function iconUrl(icon) { return `https://openweathermap.org/img/wn/${icon}@2x.png`; }
export function iconHTML(icon) { return `<img class="weather-icon" src="${iconUrl(icon)}" alt="Погода">`; }
export function timeLabel(dt, offset = 0) { return new Date((dt + offset)*1000).toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit',timeZone:'UTC'}); }
export function setup(load) {
  let busy = false;
  async function run(city) {
    if (busy) return;
    city = city.trim();
    if (!city) { showError('Введіть назву міста.'); return; }
    busy = true; showError(); $('loading').hidden = false;
    try { await load(city); localStorage.setItem('weatherCity',city); }
    catch (e) { showError(e.message || 'Сталася помилка.'); }
    finally { $('loading').hidden = true; busy = false; }
  }
  $('search').addEventListener('submit', e => { e.preventDefault(); run($('city').value); });
  const city = localStorage.getItem('weatherCity') || 'Київ';
  $('city').value = city; run(city);
}
