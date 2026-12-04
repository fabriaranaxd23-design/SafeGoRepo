package com.safego.config;

import com.safego.dao.ContactoEmergenciaDAO;
import com.safego.dao.UsuarioDAO;
import com.safego.model.ContactoEmergencia;
import com.safego.model.Usuario;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner initData(UsuarioDAO usuarioDAO, ContactoEmergenciaDAO contactoDAO, PasswordEncoder encoder) {
        return args -> {
            if (usuarioDAO.findByEmail("pasajero@safego.com").isEmpty()) {
                Usuario pasajero = usuarioDAO.save(new Usuario(
                        "Fabrizzio Arana", "pasajero@safego.com",
                        encoder.encode("123456"), "PASAJERO", "987654321"
                ));
                contactoDAO.save(new ContactoEmergencia("Contacto Familiar", "999888777", "Familia", pasajero));
                log.info("Cuenta inicial PASAJERO creada con contrasena encriptada BCrypt.");
            }
            if (usuarioDAO.findByEmail("admin@safego.com").isEmpty()) {
                usuarioDAO.save(new Usuario(
                        "Central SafeGo", "admin@safego.com",
                        encoder.encode("admin123"), "ADMIN", "900111222"
                ));
                log.info("Cuenta inicial ADMIN creada con contrasena encriptada BCrypt.");
            }
        };
    }
}