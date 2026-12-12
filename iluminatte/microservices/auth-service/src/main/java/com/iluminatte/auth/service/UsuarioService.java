package com.iluminatte.auth.service;

import com.iluminatte.auth.entity.Usuario;
import com.iluminatte.auth.repository.UsuarioRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UsuarioService implements UserDetailsService {

    private final UsuarioRepository repo;
    private final BCryptPasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository repo) {
        this.repo = repo;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    // -------------------------------
    // Registro de usuario
    public Usuario registrar(String nombreUsuario, String contrasena) {
        Usuario u = new Usuario();
        u.setIdUsuario((int)(System.currentTimeMillis() % Integer.MAX_VALUE)); // id manual
        u.setNombreUsuario(nombreUsuario);
        u.setContrasena(passwordEncoder.encode(contrasena));
        u.setFechaCreacion(LocalDateTime.now());
        u.setEstado("ACTIVO");
        return repo.save(u);
    }

    // -------------------------------
    // Login manual
    public Optional<Usuario> login(String nombreUsuario, String contrasena) {
        Optional<Usuario> userOpt = repo.findByNombreUsuario(nombreUsuario);
        if (userOpt.isPresent()) {
            Usuario u = userOpt.get();
            if (passwordEncoder.matches(contrasena, u.getContrasena())) {
                return Optional.of(u);
            }
        }
        return Optional.empty();
    }

    // -------------------------------
    // Implementación de UserDetailsService
    @Override
    public UserDetails loadUserByUsername(String nombreUsuario) throws UsernameNotFoundException {
        Usuario u = repo.findByNombreUsuario(nombreUsuario)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + nombreUsuario));

        return User.builder()
                .username(u.getNombreUsuario())
                .password(u.getContrasena())
                .roles("USER") // Aquí puedes mapear roles reales si los tienes
                .build();
    }

    // -------------------------------
    // Getter del encoder (opcional, útil para otros servicios)
    public BCryptPasswordEncoder getPasswordEncoder() {
        return passwordEncoder;
    }
}