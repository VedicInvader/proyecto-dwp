package com.iluminatte.auth.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain)
                                    throws ServletException, IOException {

        String path = request.getServletPath();

        // ✅ Ignorar endpoints públicos (IMPORTANTE)
        if (path.startsWith("/auth/")) {
            chain.doFilter(request, response);
            return;
        }

        // 🔥 Obtener header Authorization
        String authHeader = request.getHeader("Authorization");

        String username = null;
        String token = null;

        // 🔐 Validar formato Bearer
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);

            try {
                username = jwtUtil.extraerUsuario(token);
            } catch (Exception e) {
                // Token inválido, expirado, mal firmado, etc.
                System.out.println("JWT inválido o expirado: " + e.getMessage());
            }
        }

        // 🔐 Si hay usuario y no hay autenticación aún
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            UsernamePasswordAuthenticationToken authToken =
                    new UsernamePasswordAuthenticationToken(
                            username,
                            null,
                            null // 🔥 sin roles por ahora
                    );

            authToken.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request)
            );

            SecurityContextHolder.getContext().setAuthentication(authToken);
        }

        // 👉 Continuar filtro
        chain.doFilter(request, response);
    }
}