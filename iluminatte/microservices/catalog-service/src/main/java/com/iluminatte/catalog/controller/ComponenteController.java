package com.iluminatte.catalog.controller;

import com.iluminatte.catalog.entity.Componente;
import com.iluminatte.catalog.service.ComponenteService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/componentes")
public class ComponenteController {

    private final ComponenteService service;

    public ComponenteController(ComponenteService service) {
        this.service = service;
    }

    @PostMapping
    public Componente crear(@RequestBody Componente componente) {
        return service.crear(componente);
    }

    @GetMapping
    public List<Componente> obtenerTodos() {
        return service.obtenerTodos();
    }

    @GetMapping("/{id}")
    public Componente obtenerPorId(@PathVariable Long id) {
        return service.obtenerPorId(id);
    }

    @PutMapping("/{id}")
    public Componente actualizar(@PathVariable Long id, @RequestBody Componente componente) {
        return service.actualizar(id, componente);
    }

    @DeleteMapping("/{id}")
    public String eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return "Componente eliminado";
    }

    // 🔎 Búsquedas
    @GetMapping("/buscar/nombre")
    public List<Componente> buscarPorNombre(@RequestParam String nombre) {
        return service.buscarPorNombre(nombre);
    }

    @GetMapping("/buscar/valor")
    public List<Componente> buscarPorValor(@RequestParam String valor) {
        return service.buscarPorValor(valor);
    }

    @GetMapping("/buscar/encapsulado")
    public List<Componente> buscarPorEncapsulado(@RequestParam String encapsulado) {
        return service.buscarPorEncapsulado(encapsulado);
    }
}