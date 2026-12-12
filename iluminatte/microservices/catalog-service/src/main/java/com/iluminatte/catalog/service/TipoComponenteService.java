package com.iluminatte.catalog.service;

import com.iluminatte.catalog.entity.TipoComponente;
import com.iluminatte.catalog.repository.TipoComponenteRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TipoComponenteService {

    private final TipoComponenteRepository repository;

    public TipoComponenteService(TipoComponenteRepository repository) {
        this.repository = repository;
    }

    public TipoComponente crear(TipoComponente tipo) {
        return repository.save(tipo);
    }

    public List<TipoComponente> obtenerTodos() {
        return repository.findAll();
    }
}