package com.iluminatte.catalog.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "componentes")
public class Componente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_componente")
    private Long idComponente;

    @Column(name = "nombre_componente")
    private String nombreComponente;

    // RELACIÓN
    @ManyToOne
    @JoinColumn(name = "id_tipo")
    private TipoComponente tipo;

    @Column(name = "valor_nominal")
    private String valorNominal;

    @Column(name = "tolerancia")
    private String tolerancia;

    @Column(name = "potencia_voltaje")
    private String potenciaVoltaje;

    @Column(name = "encapsulado")
    private String encapsulado;

    @Column(name = "fabricante")
    private String fabricante;

    @Column(name = "precio_compra")
    private Integer precioCompra;

    @Column(name = "precio_venta")
    private Integer precioVenta;

    @Column(name = "descripcion_tecnica")
    private String descripcionTecnica;

    @Column(name = "fecha_registro", insertable = false, updatable = false)
    private LocalDateTime fechaRegistro;

    @Column(name = "estado")
    private String estado;

    public Componente() {}

    // GETTERS Y SETTERS

    public Long getIdComponente() {
        return idComponente;
    }

    public void setIdComponente(Long idComponente) {
        this.idComponente = idComponente;
    }

    public String getNombreComponente() {
        return nombreComponente;
    }

    public void setNombreComponente(String nombreComponente) {
        this.nombreComponente = nombreComponente;
    }

    public TipoComponente getTipo() {
        return tipo;
    }

    public void setTipo(TipoComponente tipo) {
        this.tipo = tipo;
    }

    public String getValorNominal() {
        return valorNominal;
    }

    public void setValorNominal(String valorNominal) {
        this.valorNominal = valorNominal;
    }

    public String getTolerancia() {
        return tolerancia;
    }

    public void setTolerancia(String tolerancia) {
        this.tolerancia = tolerancia;
    }

    public String getPotenciaVoltaje() {
        return potenciaVoltaje;
    }

    public void setPotenciaVoltaje(String potenciaVoltaje) {
        this.potenciaVoltaje = potenciaVoltaje;
    }

    public String getEncapsulado() {
        return encapsulado;
    }

    public void setEncapsulado(String encapsulado) {
        this.encapsulado = encapsulado;
    }

    public String getFabricante() {
        return fabricante;
    }

    public void setFabricante(String fabricante) {
        this.fabricante = fabricante;
    }

    public Integer getPrecioCompra() {
        return precioCompra;
    }

    public void setPrecioCompra(Integer precioCompra) {
        this.precioCompra = precioCompra;
    }

    public Integer getPrecioVenta() {
        return precioVenta;
    }

    public void setPrecioVenta(Integer precioVenta) {
        this.precioVenta = precioVenta;
    }

    public String getDescripcionTecnica() {
        return descripcionTecnica;
    }

    public void setDescripcionTecnica(String descripcionTecnica) {
        this.descripcionTecnica = descripcionTecnica;
    }

    public LocalDateTime getFechaRegistro() {
        return fechaRegistro;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}