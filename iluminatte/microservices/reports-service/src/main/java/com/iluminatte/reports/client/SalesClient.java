package com.iluminatte.reports.client;

import com.iluminatte.reports.dto.VentaDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(
        name = "sales-service",
        contextId = "salesClient",
        url = "http://sales-service:8084"
)
public interface SalesClient {

    @GetMapping("/ventas")
    List<VentaDTO> obtenerVentas();
}