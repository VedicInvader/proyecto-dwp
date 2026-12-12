package com.iluminatte.catalog.service;

import com.iluminatte.catalog.entity.Componente;
import com.iluminatte.catalog.repository.ComponenteRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComponenteService {

    private final ComponenteRepository repository;

    public ComponenteService(ComponenteRepository repository) {
        this.repository = repository;
    }

    // Crear
    public Componente crear(Componente componente) {
        componente.setEstado("ACTIVO");
        return repository.save(componente);
    }

    // Obtener todos
    public List<Componente> obtenerTodos() {
        return repository.findAll();
    }

    // Obtener por ID
    public Componente obtenerPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Componente no encontrado"));
    }

    // Actualizar
    public Componente actualizar(Long id, Componente actualizado) {
        Componente componente = obtenerPorId(id);

        componente.setNombreComponente(actualizado.getNombreComponente());
        componente.setTipo(actualizado.getTipo());
        componente.setValorNominal(actualizado.getValorNominal());
        componente.setTolerancia(actualizado.getTolerancia());
        componente.setPotenciaVoltaje(actualizado.getPotenciaVoltaje());
        componente.setEncapsulado(actualizado.getEncapsulado());
        componente.setFabricante(actualizado.getFabricante());
        componente.setPrecioCompra(actualizado.getPrecioCompra());
        componente.setPrecioVenta(actualizado.getPrecioVenta());
        componente.setDescripcionTecnica(actualizado.getDescripcionTecnica());

        return repository.save(componente);
    }

    // Eliminar
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Componente no encontrado");
        }
        repository.deleteById(id);
    }

    // Búsquedas (RF-15)
    public List<Componente> buscarPorNombre(String nombre) {
        return repository.findByNombreComponenteContaining(nombre);
    }

    public List<Componente> buscarPorValor(String valor) {
        return repository.findByValorNominalContaining(valor);
    }

    public List<Componente> buscarPorEncapsulado(String encapsulado) {
        return repository.findByEncapsuladoContaining(encapsulado);
    }
}