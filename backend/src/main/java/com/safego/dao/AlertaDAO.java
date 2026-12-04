package com.safego.dao;

import com.safego.model.Alerta;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlertaDAO extends JpaRepository<Alerta, Long> {
    List<Alerta> findByUsuarioEmailOrderByFechaHoraDesc(String email);
    List<Alerta> findAllByOrderByFechaHoraDesc();
}