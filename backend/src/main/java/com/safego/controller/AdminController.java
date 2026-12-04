package com.safego.controller;

import com.safego.dao.*;
import com.safego.model.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private static final Logger log = LoggerFactory.getLogger(AdminController.class);
    private final AlertaDAO alertaDAO;
    private final ViajeDAO viajeDAO;
    private final UsuarioDAO usuarioDAO;

    public AdminController(AlertaDAO alertaDAO, ViajeDAO viajeDAO, UsuarioDAO usuarioDAO) {
        this.alertaDAO = alertaDAO;
        this.viajeDAO = viajeDAO;
        this.usuarioDAO = usuarioDAO;
    }

    @GetMapping("/alertas")
    public List<Alerta> todasLasAlertas() {
        log.info("Central ADMIN consulto todas las alertas SOS");
        return alertaDAO.findAllByOrderByFechaHoraDesc();
    }

    @GetMapping("/viajes")
    public List<Viaje> todosLosViajes() {
        return viajeDAO.findAll();
    }

    @GetMapping("/usuarios")
    public List<Usuario> todosLosUsuarios() {
        return usuarioDAO.findAll();
    }

    @DeleteMapping("/alertas/{id}")
    public ResponseEntity<?> resolverAlerta(@PathVariable Long id) {
        if (!alertaDAO.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        alertaDAO.deleteById(id);
        log.info("Alerta ID {} resuelta por ADMIN", id);
        return ResponseEntity.ok(Map.of("mensaje", "Alerta resuelta correctamente"));
    }
}