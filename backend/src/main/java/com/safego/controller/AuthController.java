package com.safego.controller;

import com.safego.dao.UsuarioDAO;
import com.safego.model.Usuario;
import com.safego.security.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private final UsuarioDAO usuarioDAO;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UsuarioDAO usuarioDAO, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.usuarioDAO = usuarioDAO;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (usuarioDAO.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "El correo ya esta registrado"));
        }
        Usuario u = new Usuario(
                body.getOrDefault("nombreCompleto", "Usuario Nuevo"),
                email,
                passwordEncoder.encode(body.get("password")),
                "PASAJERO",
                body.getOrDefault("telefono", "999000111")
        );
        usuarioDAO.save(u);
        log.info("Nuevo usuario registrado: {}", email);
        return ResponseEntity.ok(Map.of("mensaje", "Usuario registrado correctamente", "email", email));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        Optional<Usuario> opt = usuarioDAO.findByEmail(email);
        if (opt.isEmpty() || !passwordEncoder.matches(password, opt.get().getPasswordHash())) {
            log.warn("Intento de login fallido para: {}", email);
            return ResponseEntity.status(401).body(Map.of("error", "Credenciales incorrectas"));
        }

        Usuario u = opt.get();
        String token = jwtUtil.generarToken(u.getEmail(), u.getRol());
        log.info("Login exitoso: {} (Rol: {})", u.getEmail(), u.getRol());

        return ResponseEntity.ok(Map.of(
                "token", token,
                "email", u.getEmail(),
                "nombre", u.getNombreCompleto(),
                "rol", u.getRol()
        ));
    }
}