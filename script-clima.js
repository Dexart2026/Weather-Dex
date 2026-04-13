const themeToggle = document.getElementById("themeToggle");
const THEME_KEY = "weather_theme";
const button = document.getElementById("searchBtn");
const input = document.getElementById("cityInput");
const result = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");

const HISTORY_KEY = "weather_history";
const HISTORY_LIMIT = 5;

const apiKey="5dd2c1b2099969431d4ab5e4283a5ff3";

function escolherIconeClima(descricao) {
    const clima = descricao.toLowerCase();

    if (clima.includes("chuva")) return "🌧️";
    if (clima.includes("garoa")) return "🌦️";
    if (clima.includes("tempestade")) return "⛈️";
    if (clima.includes("trovoada")) return "⛈️";
    if (clima.includes("nuvem")) return "☁️";
    if (clima.includes("nublado")) return "☁️";
    if (clima.includes("céu limpo")) return "☀️";
    if (clima.includes("limpo")) return "☀️";
    if (clima.includes("neve")) return "❄️";
    if (clima.includes("névoa")) return "🌫️";
    if (clima.includes("neblina")) return "🌫️";
  
    return "🌤️";
}

function mudarFundo(descricao) {
    const clima = descricao.toLowerCase();

    if (clima.includes("chuva") || clima.includes("garoa")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-de-chuva.jpg')";
    } else if (clima.includes("nuvem") || clima.includes("nublado")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-nublado.jpg')";
    } else if (clima.includes("céu limpo") || clima.includes("céu limpo")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-ensolarada.jpg')";
    } else if (clima.includes("tempestade") || clima.includes("trovoada")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-de-tempestade.jpg')";
    } else if (clima.includes("neve") || clima.includes("neve")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-de-neve.webp')";
    } else if (clima.includes("neblina") || clima.includes("névoa")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-de-neblina.jpg')";
    } else if (clima.includes("limpo") || clima.includes("limpo")) {
        document.body.style.backgroundImage = "url('./imagens/imagem-clima-limpo.jpeg')";
    } else {
        document.body.style.backgroundImage = "url('./imagens/imagem-de-inicio.jpg')";
    }
}

function aplicarTema(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark-mode");
        themeToggle.textContent = " Light mode ☀︎";
    } else {
        document.body.classList.remove("dark-mode");
        themeToggle.textContent = " Dark mode ⏾";
    }
}

function alternarTema() {
    const estaEscuro = document.body.classList.contains("dark-mode");
    const novoTema = estaEscuro ? "light" : "dark";

    localStorage.setItem(THEME_KEY, novoTema);
    aplicarTema(novoTema);
}

function carregarTemaSalvo() {
    const temaSalvo = localStorage.getItem(THEME_KEY) || "light";
    aplicarTema(temaSalvo);
}

function formatarHoraLocal() {
    const agora = new Date();

    return agora.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

function formatarHoraDaCidade(timezoneOffset) {
    const agora = new Date();

    const utc = agora.getTime() + (agora.getTimezoneOffset() * 60000);
    const horaCidade = new Date(utc + (timezoneOffset * 1000));

    return horaCidade.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

function formatarDataDaCidade(timezoneOffset) {
    const agora = new Date();

    const utc = agora.getTime() + (agora.getTimezoneOffset() * 60000);
    const dataCidade = new Date(utc + (timezoneOffset * 1000));

    return dataCidade.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}
function lerHistorico() {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
}

function salvarHistorico(cidade) {
    let historico = lerHistorico();

    const cidadeNormalizada = cidade.trim();

    historico = historico.filter(item => item.toLowerCase() !== cidadeNormalizada.toLowerCase());
    historico.unshift(cidadeNormalizada);

    if (historico.length > HISTORY_LIMIT) {
        historico = historico.slice(0, HISTORY_LIMIT);
    }

    localStorage.setItem(HISTORY_KEY, JSON.stringify(historico));
    renderizarHistorico();
}

function renderizarHistorico() {
    const historico = lerHistorico();

    if (!historico.length) {
        historyList.innerHTML = `<p class="history-empty">Nenhuma busca recente ainda.</p>`;
        return;
    }

    historyList.innerHTML = historico
        .map(cidade => `<button class="history-btn" data-city="${cidade}">${cidade}</button>`)
        .join("");

    const botoesHistorico = document.querySelectorAll(".history-btn");

    botoesHistorico.forEach(botao => {
        botao.addEventListener("click", () => {
            const cidade = botao.getAttribute("data-city");
            input.value = cidade;
            buscarPorCidade(cidade);
        });
    });
}

let intervaloRelogio;

function iniciarRelogios(timezoneOffset) {
    clearInterval(intervaloRelogio);

    function atualizarRelogios() {
        const horaCidadeEl = document.getElementById("hora-cidade");
        const dataCidadeEl = document.getElementById("data-cidade");
        const horaLocalEl = document.getElementById("hora-local");

        if (horaCidadeEl) {
            horaCidadeEl.textContent = formatarHoraDaCidade(timezoneOffset);
        }

        if (dataCidadeEl) {
            dataCidadeEl.textContent = formatarDataDaCidade(timezoneOffset);
        }

        if (horaLocalEl) {
            horaLocalEl.textContent = formatarHoraLocal();
        }
    }

    atualizarRelogios();
    intervaloRelogio = setInterval(atualizarRelogios, 1000);
}
function traduzirDia(dataTexto) {
    const data = new Date(dataTexto);
    return data.toLocaleDateString("pt-BR", { weekday: "short" });
}

function filtrarPrevisao5Dias(lista) {
    const previsoes = [];
    const diasUsados = new Set();

    for (const item of lista) {
        const data = item.dt_txt.split(" ")[0];
        const hora = item.dt_txt.split(" ")[1];

        if (hora === "12:00:00" && !diasUsados.has(data)) {
            diasUsados.add(data);
            previsoes.push(item);
        }

        if (previsoes.length === 5) break;
    }

    return previsoes;
}

function animarTrocaCidade() {
    const weatherInfo = document.querySelector(".weather-info");
    if (weatherInfo) {
        weatherInfo.classList.remove("animando");
        void weatherInfo.offsetWidth;
        weatherInfo.classList.add("animando");
    }
}

function obterIconeOpenWeather(iconCode) {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

async function buscarPorCidade(city) {
    result.innerHTML = `<p class="loading">⏳ Buscando clima...</p>`;

    try {
        const respostaAtual = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        const dataAtual = await respostaAtual.json();

        if (dataAtual.cod === "404" || dataAtual.cod === 404) {
            result.innerHTML = `<p class="erro">Cidade não encontrada ✖</p>`;
            return;
        }
        salvarHistorico(dataAtual.name);

        const respostaForecast = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        const dataForecast = await respostaForecast.json();

        renderizarClima(dataAtual, dataForecast);
    } catch {
        result.innerHTML = `<p class="erro">Erro ao buscar o clima. Tente novamente.</p>`;
    }
}


async function buscarPorCoordenadas(lat, lon) {
    result.innerHTML = `<p class="loading">📍 Buscando clima da sua localização...</p>`;

    try {
        const respostaAtual = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        const dataAtual = await respostaAtual.json();

        const respostaForecast = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        const dataForecast = await respostaForecast.json();

        renderizarClima(dataAtual, dataForecast, true);
    } catch {
        result.innerHTML = `<p class="erro">Não foi possível carregar sua localização.</p>`;
    }
}

function renderizarClima(dataAtual, dataForecast, localizacaoAtual = false) {
    const descricao = dataAtual.weather[0].description;
    const iconeAtual = obterIconeOpenWeather(dataAtual.weather[0].icon);
    const previsoes = filtrarPrevisao5Dias(dataForecast.list);

    mudarFundo(descricao);

    result.innerHTML = `
        <div class="weather-info animando">
            <div class="city">
                <img src="./imagens/pngcity.com.png" class="city-emoji" alt="cidade">
                <h2>${dataAtual.name}</h2>
            </div>

            ${localizacaoAtual ? `<p class="aviso">📍 Clima da sua localização atual</p>` : ""}
            <div class="weather-info2">
                <div class="temp">
                    <span>🌡️</span>
                    <p>${dataAtual.main.temp.toFixed(1)}°C</p>
                </div>

                <div class="desc">
                    <img src="${iconeAtual}"class="weather-icon-main" alt="${descricao}">
                    <p>${descricao}</p>
                </div>
            </div>
            <div class="time-box">
                    <div class="time-card">
                        <p class="time-label">🕒 Horário em ${dataAtual.name}</p>
                        <h3 id="hora-cidade">--:--:--</h3>
                        <p id="data-cidade">--</p>
                    </div>

                    <div class="time-card">
                        <p class="time-label">📍Seu horário local</p>
                        <h3 id="hora-local">--:--:--</h3>
                    </div>
            </div>
            <div class="extra-info">
                <p>🌡️ Sensação térmica: ${dataAtual.main.feels_like.toFixed(1)}°C</p>

                <div class="temp-range">
                    <span>🔺 ${dataAtual.main.temp_max.toFixed(1)}°C</span>
                    <span>🔻 ${dataAtual.main.temp_min.toFixed(1)}°C</span>
                </div>

                <p>💧 Umidade: ${dataAtual.main.humidity}%</p>
                <p>🍃 Vento: ${dataAtual.wind.speed} m/s</p>
                
            </div>

            <div class="forecast-box">
                ${previsoes.map(item => `
                    <div class="forecast-card">
                        <h4>${traduzirDia(item.dt_txt)}</h4>
                        <img src="${obterIconeOpenWeather(item.weather[0].icon)}" class="forecast-icon" alt="${item.weather[0].description}">
                        <p>${item.main.temp.toFixed(1)}°C</p>
                        <p>${item.weather[0].description}</p>
                    </div>
                `).join("")}
            </div>
        </div>
    `;
    iniciarRelogios(dataAtual.timezone);               
    animarTrocaCidade();
}

function buscarClima() {
    const city = input.value.trim();

    if (!city) {
        result.innerHTML = `<p class="aviso">Digite uma cidade ⚠️</p>`;
        return;
    }

    buscarPorCidade(city);
}

function carregarLocalizacaoInicial() {
    if (!navigator.geolocation) {
        result.innerHTML = `<p class="aviso">Seu navegador não suporta geolocalização.</p>`;
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (posicao) => {
            const lat = posicao.coords.latitude;
            const lon = posicao.coords.longitude;
            buscarPorCoordenadas(lat, lon);
        },
        () => {
            result.innerHTML = `<p class="aviso">Permissão de localização negada. Pesquise uma cidade.</p>`;
        }
    );
}

button.addEventListener("click", buscarClima);

input.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        buscarClima();
    }
});

window.addEventListener("load", () => {
        carregarTemaSalvo();
        renderizarHistorico();
        carregarLocalizacaoInicial()
});

themeToggle.addEventListener("click", alternarTema);