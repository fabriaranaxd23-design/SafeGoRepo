package com.safego.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "viajes")
public class Viaje {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idViaje;

    private String origen;
    private String destino;
    private String placaTaxi;
    private String estadoViaje;
    private LocalDateTime fechaInicio = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    public Viaje() {}

    public Long getIdViaje() { return idViaje; }
    public void setIdViaje(Long idViaje) { this.idViaje = idViaje; }
    public String getOrigen() { return origen; }
    public void setOrigen(String origen) { this.origen = origen; }
    public String getDestino() { return destino; }
    public void setDestino(String destino) { this.destino = destino; }
    public String getPlacaTaxi() { return placaTaxi; }
    public void setPlacaTaxi(String placaTaxi) { this.placaTaxi = placaTaxi; }
    public String getEstadoViaje() { return estadoViaje; }
    public void setEstadoViaje(String estadoViaje) { this.estadoViaje = estadoViaje; }
    public LocalDateTime getFechaInicio() { return fechaInicio; }
    public void setFechaInicio(LocalDateTime fechaInicio) { this.fechaInicio = fechaInicio; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}