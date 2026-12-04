const API = "http://localhost:8080/api";

let passengerMap = null;
let adminMap = null;
let taxiMarker = null;
let routeTimer = null;
let adminMarkers = [];
let isRecording = false;

// Ruta realista en Nuevo Chimbote (UTP -> Av. Pacífico -> Plaza Mayor)
const RUTA_DEMO = [
    [-9.1194, -78.5142],
    [-9.1206, -78.5178],
    [-9.1219, -78.5214],
    [-9.1231, -78.5255],
    [-9.1242, -78.5290],
    [-9.1248, -78.5322]
];
let rutaIndex = 0;

// Catálogo realista de conductores asignados al iniciar viaje
const CONDUCTORES = [
    { nombre: "Carlos Mendoza R.", iniciales: "CM", auto: "Kia Rio Sedán · Blanco" },
    { nombre: "Luis Alberto Paredes", iniciales: "LP", auto: "Hyundai Grand i10 · Plata" },
    { nombre: "Jorge Chávez Quiroz", iniciales: "JC", auto: "Toyota Yaris · Gris Oscuro" }
];

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
    };
}

function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}

/* ===================== AUTH ===================== */
function switchAuthTab(tab) {
    document.getElementById("loginMsg").textContent = "";
    const isLogin = tab === "login";
    document.getElementById("tabLoginBtn").classList.toggle("active", isLogin);
    document.getElementById("tabRegisterBtn").classList.toggle("active", !isLogin);
    document.getElementById("formLogin").classList.toggle("hidden", !isLogin);
    document.getElementById("formRegister").classList.toggle("hidden", isLogin);
}

function fillDemo(email, pass) {
    switchAuthTab("login");
    document.getElementById("email").value = email;
    document.getElementById("password").value = pass;
}

async function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const msg = document.getElementById("loginMsg");
    msg.textContent = "";

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
            msg.textContent = data.error || "Credenciales inválidas";
            return;
        }
        localStorage.setItem("token", data.token);
        localStorage.setItem("rol", data.rol);
        localStorage.setItem("nombre", data.nombre);
        mostrarPantalla();
    } catch {
        msg.textContent = "Sin conexión con el servidor (localhost:8080)";
    }
}

async function registrar() {
    const nombreCompleto = document.getElementById("regNombre").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const telefono = document.getElementById("regTelefono").value.trim();
    const password = document.getElementById("regPassword").value;
    const msg = document.getElementById("loginMsg");

    if (!nombreCompleto || !email || !password) {
        msg.textContent = "Completa todos los campos obligatorios";
        return;
    }

    try {
        const res = await fetch(`${API}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombreCompleto, email, telefono, password })
        });
        const data = await res.json();
        if (!res.ok) {
            msg.textContent = data.error || "No se pudo registrar";
            return;
        }
        fillDemo(email, password);
        showToast("Cuenta creada. Ya puedes iniciar sesión.");
    } catch {
        msg.textContent = "Error de conexión con el servidor";
    }
}

function logout() {
    localStorage.clear();
    clearInterval(routeTimer);
    mostrarPantalla();
}

function mostrarPantalla() {
    const token = localStorage.getItem("token");
    const rol = localStorage.getItem("rol");
    const nombre = localStorage.getItem("nombre") || "Usuario";

    document.getElementById("loginView").classList.add("hidden");
    document.getElementById("pasajeroView").classList.add("hidden");
    document.getElementById("adminView").classList.add("hidden");

    if (!token) {
        document.getElementById("loginView").classList.remove("hidden");
        return;
    }

    if (rol === "ADMIN") {
        document.getElementById("adminView").classList.remove("hidden");
        initAdminMap();
        cargarAdminAlertas();
    } else {
        document.getElementById("pasajeroView").classList.remove("hidden");
        document.getElementById("circlePillName").textContent = "Círculo de " + nombre.split(" ")[0];
        initPassengerMap(nombre);
        cargarViajes();
        cargarContactos();
    }
}

/* ===================== MAPAS (LEAFLET + CARTO VOYAGER) ===================== */
function getInitials(name) {
    return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function initPassengerMap(nombre) {
    if (!passengerMap) {
        passengerMap = L.map("passengerMap", { zoomControl: false }).setView([-9.1285, -78.5235], 14);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap"
        }).addTo(passengerMap);

        // Línea de ruta morada estilo Life360
        L.polyline(RUTA_DEMO, {
            color: "#6B2CF5",
            weight: 5,
            opacity: 0.85,
            lineCap: "round"
        }).addTo(passengerMap);

        // Pin de destino
        L.circleMarker(RUTA_DEMO[RUTA_DEMO.length - 1], {
            radius: 7,
            fillColor: "#111827",
            color: "#FFFFFF",
            weight: 3,
            fillOpacity: 1
        }).addTo(passengerMap);

        // Pin vivo del pasajero en el taxi
        const userIcon = L.divIcon({
            className: "",
            html: `<div class="l360-pin">${getInitials(nombre)}</div>`,
            iconSize: [38, 38],
            iconAnchor: [19, 19]
        });

        taxiMarker = L.marker(RUTA_DEMO[0], { icon: userIcon }).addTo(passengerMap);

        // Simulación suave de avance GPS en tiempo real
        clearInterval(routeTimer);
        routeTimer = setInterval(() => {
            rutaIndex = (rutaIndex + 1) % RUTA_DEMO.length;
            taxiMarker.setLatLng(RUTA_DEMO[rutaIndex]);
        }, 3500);
    }

    setTimeout(() => passengerMap.invalidateSize(), 180);
}

function recenterMap() {
    if (passengerMap && taxiMarker) {
        passengerMap.flyTo(taxiMarker.getLatLng(), 16, { duration: 0.7 });
    }
}

function initAdminMap() {
    if (!adminMap) {
        adminMap = L.map("adminMap", { zoomControl: false }).setView([-9.1285, -78.5280], 14);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap"
        }).addTo(adminMap);
    }
    setTimeout(() => adminMap.invalidateSize(), 180);
}

/* ===================== NAVEGACIÓN Y SHEET ===================== */
function switchTab(tab) {
    ["mapa", "circulo", "historial"].forEach(t => {
        document.getElementById(`tab-${t}`).classList.toggle("hidden", t !== tab);
        document.getElementById(`nav-${t}`).classList.toggle("active", t === tab);
    });
    const sheet = document.getElementById("bottomSheet");
    sheet.classList.toggle("expanded", tab !== "mapa");
}

function toggleSheetHeight() {
    document.getElementById("bottomSheet").classList.toggle("expanded");
}

function openNewTripModal() { document.getElementById("tripModal").classList.remove("hidden"); }
function openSosModal() { document.getElementById("sosModal").classList.remove("hidden"); }
function closeModals() {
    document.getElementById("tripModal").classList.add("hidden");
    document.getElementById("sosModal").classList.add("hidden");
}

function toggleAudioRecording() {
    isRecording = !isRecording;
    const btn = document.getElementById("btnAudio");
    const label = document.getElementById("audioLabel");
    btn.classList.toggle("recording", isRecording);
    label.textContent = isRecording ? "Grabando 00:30" : "Audio oculto";
    showToast(isRecording ? "Grabación de audio cifrada activada" : "Audio guardado como evidencia");
}

/* ===================== CONSUMO DE API ===================== */
async function iniciarViaje() {
    const origen = document.getElementById("origen").value.trim() || "UTP Nuevo Chimbote";
    const destino = document.getElementById("destino").value.trim() || "Plaza Mayor";
    const placaTaxi = document.getElementById("placa").value.trim().toUpperCase() || "F4B-789";

    const res = await fetch(`${API}/viajes`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ origen, destino, placaTaxi })
    });

    if (res.ok) {
        closeModals();
        switchTab("mapa");
        cargarViajes();
        showToast(`Viaje iniciado · Taxi ${placaTaxi}`);
    }
}

async function cargarViajes() {
    const res = await fetch(`${API}/viajes`, { headers: authHeaders() });
    if (!res.ok) return;
    const viajes = await res.json();

    // Sincronizar tarjeta activa del conductor con el último viaje en PostgreSQL
    if (viajes.length > 0) {
        const ultimo = viajes[0];
        const cond = CONDUCTORES[ultimo.idViaje % CONDUCTORES.length];
        document.getElementById("driverName").textContent = cond.nombre;
        document.querySelector(".driver-avatar").textContent = cond.iniciales;
        document.getElementById("driverCar").textContent = cond.auto;
        document.getElementById("driverPlate").textContent = ultimo.placaTaxi;
        document.getElementById("routeOrigin").textContent = ultimo.origen;
        document.getElementById("routeDest").textContent = ultimo.destino;
    }

    document.getElementById("listaViajes").innerHTML = viajes.length
        ? viajes.map(v => `
            <div class="list-card">
                <div class="list-avatar">${v.placaTaxi.slice(0, 3)}</div>
                <div class="list-info">
                    <strong>${v.origen} → ${v.destino}</strong>
                    <span>Placa ${v.placaTaxi} · ${v.estadoViaje}</span>
                </div>
            </div>`).join("")
        : `<p class="muted">Aún no hay viajes registrados.</p>`;
}

async function cargarContactos() {
    const res = await fetch(`${API}/contactos`, { headers: authHeaders() });
    if (!res.ok) return;
    const contactos = await res.json();
    document.getElementById("contactCount").textContent = contactos.length;

    document.getElementById("listaContactos").innerHTML = contactos.length
        ? contactos.map(c => `
            <div class="list-card">
                <div class="list-avatar">${getInitials(c.nombreContacto)}</div>
                <div class="list-info">
                    <strong>${c.nombreContacto}</strong>
                    <span>${c.telefonoContacto} · ${c.parentesco || "Emergencia"}</span>
                </div>
            </div>`).join("")
        : `<p class="muted">Agrega un familiar o amigo de confianza.</p>`;
}

async function agregarContacto() {
    const nombreContacto = document.getElementById("contactoNombre").value.trim();
    const telefonoContacto = document.getElementById("contactoTelefono").value.trim();
    if (!nombreContacto || !telefonoContacto) return;

    const res = await fetch(`${API}/contactos`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ nombreContacto, telefonoContacto, parentesco: "Círculo" })
    });
    if (res.ok) {
        document.getElementById("contactoNombre").value = "";
        document.getElementById("contactoTelefono").value = "";
        cargarContactos();
        showToast("Contacto vinculado al círculo");
    }
}

async function activarSOS(tipo) {
    const pos = taxiMarker ? taxiMarker.getLatLng() : { lat: -9.1245, lng: -78.5321 };
    const placa = document.getElementById("driverPlate").textContent;
    const res = await fetch(`${API}/alertas`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
            tipoAlerta: tipo,
            latitud: pos.lat.toFixed(5),
            longitud: pos.lng.toFixed(5),
            descripcion: `Alerta ${tipo} en taxi placa ${placa}`
        })
    });

    closeModals();
    if (res.ok) {
        showToast("Alerta SOS enviada y registrada en PostgreSQL");
    }
}

async function cargarAdminAlertas() {
    const res = await fetch(`${API}/admin/alertas`, { headers: authHeaders() });
    if (!res.ok) return;
    const alertas = await res.json();

    // Limpiar y pintar pines rojos SOS en el mapa de la central
    adminMarkers.forEach(m => adminMap.removeLayer(m));
    adminMarkers = [];

    alertas.forEach(a => {
        const lat = parseFloat(a.latitud) || -9.1245;
        const lng = parseFloat(a.longitud) || -78.5321;
        const icon = L.divIcon({
            className: "",
            html: `<div class="l360-sos-pin">SOS</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });
        const marker = L.marker([lat, lng], { icon })
            .addTo(adminMap)
            .bindPopup(`<b>${a.tipoAlerta}</b><br>${a.usuario.nombreCompleto}`);
        adminMarkers.push(marker);
    });

    if (alertas.length > 0 && adminMap) {
        adminMap.setView([parseFloat(alertas[0].latitud) || -9.1245, parseFloat(alertas[0].longitud) || -78.5321], 15);
    }

    document.getElementById("listaAdminAlertas").innerHTML = alertas.length
        ? alertas.map(a => `
            <div class="alert-card">
                <div class="alert-top">
                    <span class="alert-type">#${a.idAlerta} · ${a.tipoAlerta}</span>
                    <span class="muted">${a.latitud}, ${a.longitud}</span>
                </div>
                <div class="alert-meta">
                    <b>${a.usuario.nombreCompleto}</b><br>
                    ${a.descripcion}
                </div>
                <button class="btn-resolve" onclick="resolverAlerta(${a.idAlerta})">Marcar alerta resuelta</button>
            </div>`).join("")
        : `<p class="muted">Sin alertas activas en este momento.</p>`;
}

async function resolverAlerta(id) {
    const res = await fetch(`${API}/admin/alertas/${id}`, {
        method: "DELETE",
        headers: authHeaders()
    });
    if (res.ok) {
        showToast(`Alerta #${id} resuelta`);
        cargarAdminAlertas();
    }
}

mostrarPantalla();