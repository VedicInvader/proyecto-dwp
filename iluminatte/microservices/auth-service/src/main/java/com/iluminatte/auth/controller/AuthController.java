package com.iluminatte.auth.controller;

import com.iluminatte.auth.dto.AuthRequest;
import com.iluminatte.auth.entity.Usuario;
import com.iluminatte.auth.security.JwtUtil;
import com.iluminatte.auth.service.UsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UsuarioService usuarioService;
    private final JwtUtil jwtUtil;

    public AuthController(UsuarioService usuarioService, JwtUtil jwtUtil) {
        this.usuarioService = usuarioService;
        this.jwtUtil = jwtUtil;
    }

    // 🔹 REGISTRO
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest body) {

        if (body.getUsername() == null || body.getPassword() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Username y password son obligatorios")
            );
        }

        Usuario usuario = usuarioService.registrar(
                body.getUsername(),
                body.getPassword()
        );

        return ResponseEntity.ok(usuario);
    }

    // 🔹 LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest body) {

        if (body.getUsername() == null || body.getPassword() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Username y password son obligatorios")
            );
        }

        return usuarioService.login(body.getUsername(), body.getPassword())
                .map(user -> {
                    Map<String, Object> response = new HashMap<>();
                    response.put("token", jwtUtil.generarToken(
                            user.getIdUsuario().longValue(),
                            user.getNombreUsuario()
                    ));
                    response.put("id_usuario", user.getIdUsuario());
                    response.put("username", user.getNombreUsuario());

                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.status(401).body(
                        Map.of("error", "Credenciales inválidas")
                ));
    }
}