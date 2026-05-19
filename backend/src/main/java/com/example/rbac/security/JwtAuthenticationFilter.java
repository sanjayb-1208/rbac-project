package com.example.rbac.security;

import com.example.rbac.utils.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter { // 1

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        // 2. Read the "Authorization" header from the incoming request
        String authHeader = request.getHeader("Authorization");

        String username = null;
        String token = null;

        // 3. Check if the header contains a Bearer token
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7); // Extract the token string after "Bearer "
            try {
                if (!jwtUtil.isTokenExpired(token)) {
                    username = jwtUtil.extractUsername(token);
                }
            } catch (Exception e) {
                // Token is invalid, tampered with, or expired
                logger.error("JWT Token verification failed: " + e.getMessage());
            }
        }

        // 4. If we found a valid username and the user isn't already authenticated in this request
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            String role = jwtUtil.extractRole(token);

            // Format the role to match Spring Security's authority expectation (ROLE_ADMIN, etc.)
            SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role);

            // 5. Build an internal authentication object for Spring Security
            UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                    username, null, Collections.singletonList(authority)
            );

            // 6. Save this identity into Spring's security vault for the duration of this API call
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }

        // 7. Hand the request off to the next filter or controller
        filterChain.doFilter(request, response);
    }
}