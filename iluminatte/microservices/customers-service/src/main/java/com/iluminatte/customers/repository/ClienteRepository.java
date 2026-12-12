package com.iluminatte.customers.repository;

import com.iluminatte.customers.entity.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
}