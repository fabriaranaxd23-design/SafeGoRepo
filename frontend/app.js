const API = "http://localhost:8080/api";

async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    try {
        const res = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
            document.getElementById("loginMsg").innerText = "❌ " + (data.error || "Credenciales inválidas");
            return;
        }
        localStorage.setItem("token", data.token);
        localStorage.setItem("rol", data.rol);
        localStorage.setItem("nombre", data.nombre);
        mostrarPantalla();
    } catch (err) {
        document.getElementById("loginMsg").innerText = "❌ No se pudo conectar al backend en puerto 8080";
    }
}

function mostrarPantalla() {
    const token = localStorage.getItem("token");
    const rol = localStorage.getItem("rol");
    const nombre = localStorage.getItem("nombre");

    document.getElementById("loginView").classList.add("hidden");
    document.getElementById("pasajeroView").classList.add("hidden");
    document.getElementById("adminView").classList.add("hidden");

    if (!token) {
        document.getElementById("loginView").classList.remove("hidden");
        return;
    }

    document.getElementById("subtitulo").innerText = `Hola, ${nombre} (${rol})`;
    if (rol === "ADMIN") {
        document.getElementById("adminView").classList.remove("hidden");
        cargarAdminAlertas();
    } else {
        document.getElementById("userBadge").innerText = "ROL: " + rol;
        document.getElementById("pasajeroView").classList.remove("hidden");
        cargarViajes();
        cargarContactos();
    }
}

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
    };
}

async function iniciarViaje() {
    const res = await fetch(`${API}/viajes`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
            origen: document.getElementById("origen").value,
            destino: document.getElementById("destino").value,
            placaTaxi: document.getElementById("placa").value
        })
    });
    if (res.ok) cargarViajes();
}

async function cargarViajes() {
    const res = await fetch(`${API}/viajes`, { headers: authHeaders() });
    const viajes = await res.json();
    document.getElementById("listaViajes").innerHTML = viajes.length
        ? viajes.map(v => `<div class="trip-item"><b>Taxi ${v.placaTaxi}</b> (${v.estadoViaje})<br>${v.origen} ➔ ${v.destino}</div>`).join("")
        : "<p class='hint'>Sin viajes registrados.</p>";
}

async function cargarContactos() {
    const res = await fetch(`${API}/contactos`, { headers: authHeaders() });
    const contactos = await res.json();
    document.getElementById("listaContactos").innerHTML = contactos.length
        ? contactos.map(c => `<div class="trip-item"><b>${c.nombreContacto}</b> - ${c.telefonoContacto}</div>`).join("")
        : "<p class='hint'>Sin contactos vinculados.</p>";
}

async function agregarContacto() {
    const nombreContacto = document.getElementById("contactoNombre").value;
    const telefonoContacto = document.getElementById("contactoTelefono").value;
    if (!nombreContacto || !telefonoContacto) return;
    const res = await fetch(`${API}/contactos`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ nombreContacto, telefonoContacto, parentesco: "Emergencia" })
    });
    if (res.ok) {
        document.getElementById("contactoNombre").value = "";
        document.getElementById("contactoTelefono").value = "";
        cargarContactos();
    }
}

async function activarSOS() {
    const res = await fetch(`${API}/alertas`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
            tipoAlerta: "SOS_BOTON",
            latitud: "-9.1245",
            longitud: "-78.5321",
            descripcion: "Emergencia activada desde SafeGo móvil"
        })
    });
    if (res.ok) {
        document.getElementById("sosMsg").innerText = "✅ Alerta SOS registrada en PostgreSQL.";
    }
}

async function cargarAdminAlertas() {
    const res = await fetch(`${API}/admin/alertas`, { headers: authHeaders() });
    const alertas = await res.json();
    document.getElementById("listaAdminAlertas").innerHTML = alertas.length
        ? alertas.map(a => `
            <div class="alert-item">
                <b>#${a.idAlerta} ${a.tipoAlerta}</b> - ${a.usuario.nombreCompleto}<br>
                GPS: ${a.latitud}, ${a.longitud}
                <button class="btn-resolve" onclick="resolverAlerta(${a.idAlerta})">Marcar Resuelta</button>
            </div>`).join("")
        : "<p class='hint'>No hay alertas SOS activas.</p>";
}

async function resolverAlerta(id) {
    await fetch(`${API}/admin/alertas/${id}`, { method: "DELETE", headers: authHeaders() });
    cargarAdminAlertas();
}

function logout() {
    localStorage.clear();
    document.getElementById("subtitulo").innerText = "Monitoreo seguro en tiempo real";
    mostrarPantalla();
}

mostrarPantalla();