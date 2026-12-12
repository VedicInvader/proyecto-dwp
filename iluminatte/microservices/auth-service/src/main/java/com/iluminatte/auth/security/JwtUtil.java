package com.iluminatte.auth.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    private final Key SECRET_KEY = Keys.hmacShaKeyFor(
            "mi_clave_secreta_muy_larga_para_seguridad_123456".getBytes(StandardCharsets.UTF_8)
    );

    // 🔥 GENERAR TOKEN CON ID + USERNAME
    public String generarToken(Long idUsuario, String username) {
        return Jwts.builder()
                .setSubject(username)
                .claim("id_usuario", idUsuario)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60)) // 1 hora
                .signWith(SECRET_KEY, SignatureAlgorithm.HS256)
                .compact();
    }

    // Obtener username
    public String extraerUsuario(String token) {
        return extraerClaims(token).getSubject();
    }

    // 🔥 Obtener ID usuario
    public Long extraerIdUsuario(String token) {
        Object id = extraerClaims(token).get("id_usuario");
        return ((Number) id).longValue();
    }

    private Claims extraerClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(SECRET_KEY)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}