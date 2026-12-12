package com.iluminatte.sales.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;

@Component
public class JwtUtil {

    private final Key SECRET_KEY = Keys.hmacShaKeyFor(
            "mi_clave_secreta_muy_larga_para_seguridad_123456".getBytes(StandardCharsets.UTF_8)
    );

    public Long extraerIdUsuario(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(SECRET_KEY)
                .build()
                .parseClaimsJws(token)
                .getBody();

        return ((Number) claims.get("id_usuario")).longValue();
    }
}