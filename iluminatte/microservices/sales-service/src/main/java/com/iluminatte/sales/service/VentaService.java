package com.iluminatte.sales.service;

import com.iluminatte.sales.dto.VentaRequest;
import com.iluminatte.sales.entity.DetalleVenta;
import com.iluminatte.sales.entity.Venta;
import com.iluminatte.sales.repository.DetalleVentaRepository;
import com.iluminatte.sales.repository.VentaRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Service
public class VentaService {

    private final VentaRepository ventaRepository;
    private final DetalleVentaRepository detalleRepository;
    private final RestTemplate restTemplate;

    public VentaService(VentaRepository ventaRepository,
                        DetalleVentaRepository detalleRepository) {
        this.ventaRepository = ventaRepository;
        this.detalleRepository = detalleRepository;
        this.restTemplate = new RestTemplate();
    }

    // 🔴 CREAR VENTA
    public Venta crearVenta(VentaRequest request) {

        int subtotal = 0;

        // VALIDAR STOCK
        for (VentaRequest.DetalleRequest d : request.getDetalles()) {

            String url = "http://inventory-service:8083/inventario/stock?idComponente="
                    + d.getIdComponente() + "&cantidad=" + d.getCantidad();

            Boolean hayStock = restTemplate.getForObject(url, Boolean.class);

            if (hayStock == null || !hayStock) {
                throw new RuntimeException("Stock insuficiente para componente: " + d.getIdComponente());
            }

            subtotal += d.getCantidad() * d.getPrecioUnitario();
        }

        int impuestos = (int) (subtotal * 0.16);
        int total = subtotal + impuestos;

        // CREAR VENTA
        Venta venta = new Venta();
        venta.setIdCliente(request.getIdCliente());
        venta.setIdUsuario(request.getIdUsuario());
        venta.setMetodoPago(request.getMetodoPago());
        venta.setSubtotal(subtotal);
        venta.setImpuestos(impuestos);
        venta.setTotal(total);
        venta.setEstadoVenta("COMPLETADA");

        venta = ventaRepository.save(venta);

        // GUARDAR DETALLES + DESCONTAR STOCK
        for (VentaRequest.DetalleRequest d : request.getDetalles()) {

            DetalleVenta detalle = new DetalleVenta();
            detalle.setIdVenta(venta.getIdVenta());
            detalle.setIdComponente(d.getIdComponente());
            detalle.setCantidad(d.getCantidad());
            detalle.setPrecioUnitario(d.getPrecioUnitario());
            detalle.setSubtotalProducto(d.getCantidad() * d.getPrecioUnitario());

            detalleRepository.save(detalle);

            // Descontar stock
            String url = "http://inventory-service:8083/inventario/descontar?idComponente="
                    + d.getIdComponente() + "&cantidad=" + d.getCantidad();

            restTemplate.postForObject(url, null, String.class);
        }

        return venta;
    }

    // 🟢 NUEVO: LISTAR VENTAS
    public List<Venta> obtenerVentas() {
        return ventaRepository.findAll();
    }
}