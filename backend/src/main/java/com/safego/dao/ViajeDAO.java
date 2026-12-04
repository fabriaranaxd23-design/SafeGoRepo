package com.safego.dao;

import com.safego.model.Viaje;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ViajeDAO extends JpaRepository<Viaje, Long> {
    List<Viaje> findByUsuarioEmailOrderByFechaInicioDesc(String email);
}