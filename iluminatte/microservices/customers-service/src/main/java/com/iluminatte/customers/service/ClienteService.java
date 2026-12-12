package com.iluminatte.customers.service;

import com.iluminatte.customers.entity.Cliente;
import com.iluminatte.customers.repository.ClienteRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    // Crear cliente
    public Cliente crearCliente(Cliente cliente) {
        cliente.setEstado("ACTIVO");
        return clienteRepository.save(cliente);
    }

    // Obtener todos
    public List<Cliente> obtenerClientes() {
        return clienteRepository.findAll();
    }

    // Obtener por ID
    public Optional<Cliente> obtenerPorId(Long id) {
        return clienteRepository.findById(id);
    }

    // Actualizar cliente
    public Cliente actualizarCliente(Long id, Cliente clienteActualizado) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        cliente.setNombre(clienteActualizado.getNombre());
        cliente.setApellido(clienteActualizado.getApellido());
        cliente.setTelefono(clienteActualizado.getTelefono());
        cliente.setCorreo(clienteActualizado.getCorreo());
        cliente.setDireccion(clienteActualizado.getDireccion());
        cliente.setRfc(clienteActualizado.getRfc());

        return clienteRepository.save(cliente);
    }

    // Eliminar cliente (DELETE REAL)
    public void eliminarCliente(Long id) {
        if (!clienteRepository.existsById(id)) {
            throw new RuntimeException("Cliente no encontrado");
        }

        clienteRepository.deleteById(id);
    }
}