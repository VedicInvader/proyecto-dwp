package com.iluminatte.inventory.repository;

import com.iluminatte.inventory.entity.Inventario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InventarioRepository extends JpaRepository<Inventario, Long> {

    Optional<Inventario> findByIdComponente(Long idComponente);
}