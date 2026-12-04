package com.safego.model;

import jakarta.persistence.*;

@Entity
@Table(name = "contactos_emergencia")
public class ContactoEmergencia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idContacto;

    @Column(nullable = false)
    private String nombreContacto;

    @Column(nullable = false)
    private String telefonoContacto;

    private String parentesco;

    @ManyToOne
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    public ContactoEmergencia() {}

    public ContactoEmergencia(String nombreContacto, String telefonoContacto, String parentesco, Usuario usuario) {
        this.nombreContacto = nombreContacto;
        this.telefonoContacto = telefonoContacto;
        this.parentesco = parentesco;
        this.usuario = usuario;
    }

    public Long getIdContacto() { return idContacto; }
    public void setIdContacto(Long idContacto) { this.idContacto = idContacto; }
    public String getNombreContacto() { return nombreContacto; }
    public void setNombreContacto(String nombreContacto) { this.nombreContacto = nombreContacto; }
    public String getTelefonoContacto() { return telefonoContacto; }
    public void setTelefonoContacto(String telefonoContacto) { this.telefonoContacto = telefonoContacto; }
    public String getParentesco() { return parentesco; }
    public void setParentesco(String parentesco) { this.parentesco = parentesco; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}