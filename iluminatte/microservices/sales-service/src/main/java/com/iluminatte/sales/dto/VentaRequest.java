package com.iluminatte.sales.dto;

import java.util.List;

public class VentaRequest {

    private Long idCliente;
    private Long idUsuario;
    private String metodoPago;

    private List<DetalleRequest> detalles;

    public static class DetalleRequest {
        private Long idComponente;
        private Integer cantidad;
        private Integer precioUnitario;

        public Long getIdComponente() { return idComponente; }
        public void setIdComponente(Long idComponente) { this.idComponente = idComponente; }

        public Integer getCantidad() { return cantidad; }
        public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }

        public Integer getPrecioUnitario() { return precioUnitario; }
        public void setPrecioUnitario(Integer precioUnitario) { this.precioUnitario = precioUnitario; }
    }

    public Long getIdCliente() { return idCliente; }
    public void setIdCliente(Long idCliente) { this.idCliente = idCliente; }

    public Long getIdUsuario() { return idUsuario; }
    public void setIdUsuario(Long idUsuario) { this.idUsuario = idUsuario; }

    public String getMetodoPago() { return metodoPago; }
    public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }

    public List<DetalleRequest> getDetalles() { return detalles; }
    public void setDetalles(List<DetalleRequest> detalles) { this.detalles = detalles; }
}