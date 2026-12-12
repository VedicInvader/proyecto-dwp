package com.iluminatte.reports.dto;

public class VentaDTO {

    private Long idVenta;
    private Long idCliente;
    private Long idUsuario;
    private int total;

    public Long getIdVenta() { return idVenta; }
    public void setIdVenta(Long idVenta) { this.idVenta = idVenta; }

    public Long getIdCliente() { return idCliente; }
    public void setIdCliente(Long idCliente) { this.idCliente = idCliente; }

    public Long getIdUsuario() { return idUsuario; }
    public void setIdUsuario(Long idUsuario) { this.idUsuario = idUsuario; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }
}