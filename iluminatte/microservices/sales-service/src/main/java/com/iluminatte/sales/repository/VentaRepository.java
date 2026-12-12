package com.iluminatte.sales.repository;

import com.iluminatte.sales.entity.Venta;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VentaRepository extends JpaRepository<Venta, Long> {
}