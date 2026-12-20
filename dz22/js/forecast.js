import { $, request, setup, setBackground, iconHTML, timeLabel } from './common.js';
let chartInstance;
async function getForecast(city) { return await request('forecast', city); }
function renderChart(list, offset) {
  if (chartInstance) chartInstance.destroy();
  if (typeof Chart === 'undefined') throw new Error('Chart.js не завантажився. Перевірте інтернет.');
  chartInstance = new Chart($('tempChart'), {
    type:'line', data:{labels:list.map(x=>timeLabel(x.dt,offset)),datasets:[{label:'Температура °C',data:list.map(x=>x.main.temp),borderColor:'#fff',backgroundColor:'rgba(255,255,255,.2)',fill:true,tension:0.4,pointRadius:4}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#fff'}},tooltip:{enabled:true}},scales:{x:{ticks:{color:'#fff'},grid:{color:'rgba(255,255,255,.2)'}},y:{ticks:{color:'#fff'},grid:{color:'rgba(255,255,255,.2)'}}}}
  });
}
function renderForecast(data) {
  const list = data.list, offset = data.city.timezone || 0;
  const first = list.slice(0,8);
  $('location').textContent = `${data.city.name}, ${data.city.country}`;
  setBackground(list[0].weather[0].main);
  renderChart(first, offset);
  $('hours').innerHTML = first.map(x=>`<article class="item"><strong>${timeLabel(x.dt,offset)}</strong><br>${iconHTML(x.weather[0].icon)}<br>${Math.round(x.main.temp)}°C</article>`).join('');
  const groups = {};
  for (const x of list) { const date = x.dt_txt.split(' ')[0]; (groups[date] ||= []).push(x); }
  $('days').innerHTML = Object.entries(groups).map(([date,items])=>{
    const min = Math.min(...items.map(x=>x.main.temp_min));
    const max = Math.max(...items.map(x=>x.main.temp_max));
    const humidity = Math.round(items.reduce((s,x)=>s+x.main.humidity,0)/items.length);
    const icon = items[Math.floor(items.length/2)].weather[0].icon;
    const label = new Date(date+'T12:00:00Z').toLocaleDateString('uk-UA',{day:'numeric',month:'long',timeZone:'UTC'});
    return `<article class="item"><strong>${label}</strong><br>${iconHTML(icon)}<br>Мін: ${Math.round(min)}°C<br>Макс: ${Math.round(max)}°C<br>Вологість: ${humidity}%</article>`;
  }).join('');
}
setup(async city => { const data = await getForecast(city); renderForecast(data); });
