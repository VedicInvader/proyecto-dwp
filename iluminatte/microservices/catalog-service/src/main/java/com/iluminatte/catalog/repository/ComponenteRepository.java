package com.iluminatte.catalog.repository;

import com.iluminatte.catalog.entity.Componente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComponenteRepository extends JpaRepository<Componente, Long> {

    // Búsquedas útiles (RF-15)
    List<Componente> findByNombreComponenteContaining(String nombre);
    List<Componente> findByValorNominalContaining(String valor);
    List<Componente> findByEncapsuladoContaining(String encapsulado);
}