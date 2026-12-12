package com.iluminatte.reports.service;

import com.iluminatte.reports.client.SalesClient;
import com.iluminatte.reports.dto.VentaDTO;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReportService {

    private final SalesClient salesClient;

    public ReportService(SalesClient salesClient) {
        this.salesClient = salesClient;
    }

    public List<VentaDTO> obtenerVentas() {
        return salesClient.obtenerVentas();
    }
}