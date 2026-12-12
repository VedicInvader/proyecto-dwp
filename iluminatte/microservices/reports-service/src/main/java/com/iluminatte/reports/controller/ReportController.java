package com.iluminatte.reports.controller;

import com.iluminatte.reports.dto.VentaDTO;
import com.iluminatte.reports.service.ReportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/ventas")
    public List<VentaDTO> obtenerVentas() {
        return reportService.obtenerVentas();
    }
}