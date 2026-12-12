package com.iluminatte.reports.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

@FeignClient(name = "sales-service", url = "http://sales-service:8084")
public interface VentaClient {

    @GetMapping("/ventas")
    List<Map<String, Object>> obtenerVentas();

    @GetMapping("/ventas/por-fecha")
    List<Map<String, Object>> ventasPorFecha(
            @RequestParam String inicio,
            @RequestParam String fin
    );
}