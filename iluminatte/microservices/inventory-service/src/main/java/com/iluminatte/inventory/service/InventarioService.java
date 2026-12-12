package com.iluminatte.inventory.service;

import com.iluminatte.inventory.entity.Inventario;
import com.iluminatte.inventory.repository.InventarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InventarioService {

    private final InventarioRepository repository;

    public InventarioService(InventarioRepository repository) {
        this.repository = repository;
    }

    // Crear inventario
    public Inventario crear(Inventario inventario) {
        return repository.save(inventario);
    }

    // Obtener todos
    public List<Inventario> obtenerTodos() {
        return repository.findAll();
    }

    // Obtener por componente
    public Inventario obtenerPorComponente(Long idComponente) {
        return repository.findByIdComponente(idComponente)
                .orElseThrow(() -> new RuntimeException("Inventario no encontrado"));
    }

    // VALIDAR STOCK (CRÍTICO)
    public boolean hayStock(Long idComponente, int cantidad) {
        Inventario inv = obtenerPorComponente(idComponente);
        return inv.getCantidadDisponible() >= cantidad;
    }

    // DESCONTAR STOCK (CRÍTICO)
    public void descontarStock(Long idComponente, int cantidad) {
        Inventario inv = obtenerPorComponente(idComponente);

        if (inv.getCantidadDisponible() < cantidad) {
            throw new RuntimeException("Stock insuficiente");
        }

        inv.setCantidadDisponible(inv.getCantidadDisponible() - cantidad);

        repository.save(inv);

        // ALERTA (simple)
        if (inv.getCantidadDisponible() <= inv.getStockMinimo()) {
            System.out.println("⚠️ Stock bajo para componente: " + idComponente);
        }
    }

    // Actualizar manualmente
    public Inventario actualizar(Long id, Inventario actualizado) {
        Inventario inv = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inventario no encontrado"));

        inv.setCantidadDisponible(actualizado.getCantidadDisponible());
        inv.setStockMinimo(actualizado.getStockMinimo());

        return repository.save(inv);
    }

    // Eliminar
    public void eliminar(Long id) {
        repository.deleteById(id);
    }
}