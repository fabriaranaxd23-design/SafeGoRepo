package com.safego.dao;

import com.safego.model.ContactoEmergencia;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContactoEmergenciaDAO extends JpaRepository<ContactoEmergencia, Long> {
    List<ContactoEmergencia> findByUsuarioEmail(String email);
}