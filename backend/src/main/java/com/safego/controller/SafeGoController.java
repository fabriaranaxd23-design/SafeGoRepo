package com.safego.controller;

import com.safego.dao.*;
import com.safego.model.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SafeGoController {
    private static final Logger log = LoggerFactory.getLogger(SafeGoController.class);
    private final UsuarioDAO usuarioDAO;
    private final ViajeDAO viajeDAO;
    private final AlertaDAO alertaDAO;
    private final ContactoEmergenciaDAO contactoDAO;

    public SafeGoController(UsuarioDAO usuarioDAO, ViajeDAO viajeDAO, AlertaDAO alertaDAO, ContactoEmergenciaDAO contactoDAO) {
        this.usuarioDAO = usuarioDAO;
        this.viajeDAO = viajeDAO;
        this.alertaDAO = alertaDAO;
        this.contactoDAO = contactoDAO;
    }

    @GetMapping("/contactos")
    public List<ContactoEmergencia> misContactos(Authentication auth) {
        return contactoDAO.findByUsuarioEmail(auth.getName());
    }

    @PostMapping("/contactos")
    public ContactoEmergencia agregarContacto(@RequestBody Map<String, String> body, Authentication auth) {
        Usuario u = usuarioDAO.findByEmail(auth.getName()).orElseThrow();
        ContactoEmergencia c = new ContactoEmergencia(
                body.get("nombreContacto"), body.get("telefonoContacto"),
                body.getOrDefault("parentesco", "Familiar"), u
        );
        log.info("Contacto de emergencia agregado por {}", u.getEmail());
        return contactoDAO.save(c);
    }

    @GetMapping("/viajes")
    public List<Viaje> misViajes(Authentication auth) {
        return viajeDAO.findByUsuarioEmailOrderByFechaInicioDesc(auth.getName());
    }

    @PostMapping("/viajes")
    public Viaje iniciarViaje(@RequestBody Map<String, String> body, Authentication auth) {
        Usuario u = usuarioDAO.findByEmail(auth.getName()).orElseThrow();
        Viaje v = new Viaje();
        v.setOrigen(body.getOrDefault("origen", "UTP Nuevo Chimbote"));
        v.setDestino(body.getOrDefault("destino", "Casa"));
        v.setPlacaTaxi(body.getOrDefault("placaTaxi", "ABC-123"));
        v.setEstadoViaje("EN_CURSO");
        v.setUsuario(u);
        Viaje guardado = viajeDAO.save(v);
        log.info("Viaje ID {} iniciado por {} en placa {}", guardado.getIdViaje(), u.getEmail(), guardado.getPlacaTaxi());
        return guardado;
    }

    @GetMapping("/alertas")
    public List<Alerta> misAlertas(Authentication auth) {
        return alertaDAO.findByUsuarioEmailOrderByFechaHoraDesc(auth.getName());
    }

    @PostMapping("/alertas")
    public ResponseEntity<Alerta> dispararAlerta(@RequestBody Map<String, String> body, Authentication auth) {
        Usuario u = usuarioDAO.findByEmail(auth.getName()).orElseThrow();
        Alerta a = new Alerta();
        a.setTipoAlerta(body.getOrDefault("tipoAlerta", "SOS_BOTON"));
        a.setLatitud(body.getOrDefault("latitud", "-9.1245"));
        a.setLongitud(body.getOrDefault("longitud", "-78.5321"));
        a.setDescripcion(body.getOrDefault("descripcion", "Alerta SOS activada desde app movil"));
        a.setUsuario(u);
        Alerta guardada = alertaDAO.save(a);
        log.error("ALERTA SOS [ID {}] ACTIVADA por {} | Tipo: {} | GPS: {}, {}",
                guardada.getIdAlerta(), u.getEmail(), guardada.getTipoAlerta(), guardada.getLatitud(), guardada.getLongitud());
        return ResponseEntity.status(201).body(guardada);
    }
}