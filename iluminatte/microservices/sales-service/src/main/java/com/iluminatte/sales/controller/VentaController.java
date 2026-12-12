package com.iluminatte.sales.controller;

import com.iluminatte.sales.dto.VentaRequest;
import com.iluminatte.sales.entity.Venta;
import com.iluminatte.sales.security.JwtUtil;
import com.iluminatte.sales.service.VentaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ventas")
public class VentaController {

    private final VentaService ventaService;
    private final JwtUtil jwtUtil;

    public VentaController(VentaService ventaService, JwtUtil jwtUtil) {
        this.ventaService = ventaService;
        this.jwtUtil = jwtUtil;
    }

    // 🔴 CREAR VENTA (CON TOKEN)
    @PostMapping
    public ResponseEntity<?> crearVenta(
            @RequestBody VentaRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {

        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("Token inválido o faltante");
            }

            String token = authHeader.replace("Bearer ", "");
            Long idUsuario = jwtUtil.extraerIdUsuario(token);

            request.setIdUsuario(idUsuario);

            Venta venta = ventaService.crearVenta(request);

            return ResponseEntity.status(HttpStatus.CREATED).body(venta);

        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al crear la venta: " + e.getMessage());
        }
    }

    // 🟢 LISTAR VENTAS (PARA reports-service)
    @GetMapping
    public ResponseEntity<List<Venta>> listarVentas() {

        List<Venta> ventas = ventaService.obtenerVentas();

        return ResponseEntity.ok(ventas);
    }
}