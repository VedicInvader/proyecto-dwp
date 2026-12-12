package com.iluminatte.catalog.controller;

import com.iluminatte.catalog.entity.TipoComponente;
import com.iluminatte.catalog.service.TipoComponenteService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tipos")
public class TipoComponenteController {

    private final TipoComponenteService service;

    public TipoComponenteController(TipoComponenteService service) {
        this.service = service;
    }

    @PostMapping
    public TipoComponente crear(@RequestBody TipoComponente tipo) {
        return service.crear(tipo);
    }

    @GetMapping
    public List<TipoComponente> obtenerTodos() {
        return service.obtenerTodos();
    }
}