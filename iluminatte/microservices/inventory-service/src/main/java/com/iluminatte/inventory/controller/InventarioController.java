package com.iluminatte.inventory.controller;

import com.iluminatte.inventory.entity.Inventario;
import com.iluminatte.inventory.service.InventarioService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventario")
public class InventarioController {

    private final InventarioService service;

    public InventarioController(InventarioService service) {
        this.service = service;
    }

    @PostMapping
    public Inventario crear(@RequestBody Inventario inventario) {
        return service.crear(inventario);
    }

    @GetMapping
    public List<Inventario> obtenerTodos() {
        return service.obtenerTodos();
    }

    @GetMapping("/componente/{idComponente}")
    public Inventario obtenerPorComponente(@PathVariable Long idComponente) {
        return service.obtenerPorComponente(idComponente);
    }

    // Validar stock
    @GetMapping("/stock")
    public boolean hayStock(@RequestParam Long idComponente, @RequestParam int cantidad) {
        return service.hayStock(idComponente, cantidad);
    }

    // Descontar stock
    @PostMapping("/descontar")
    public String descontar(@RequestParam Long idComponente, @RequestParam int cantidad) {
        service.descontarStock(idComponente, cantidad);
        return "Stock actualizado";
    }

    @PutMapping("/{id}")
    public Inventario actualizar(@PathVariable Long id, @RequestBody Inventario inventario) {
        return service.actualizar(id, inventario);
    }

    @DeleteMapping("/{id}")
    public String eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return "Inventario eliminado";
    }
}