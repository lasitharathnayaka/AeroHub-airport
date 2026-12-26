package com.aerohub.config;

import com.aerohub.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/ws/**",
                                "/api/auth/**",
                                "/api/health"
                        ).permitAll()
                        // Public Airport Feeds & No-Login Check-In / Baggage / Flight Board
                        .requestMatchers(HttpMethod.GET,
                                "/api/flights/**",
                                "/api/baggage/**",
                                "/api/bookings/**",
                                "/api/boarding-pass/**",
                                "/api/alerts/**"
                        ).permitAll()
                        .requestMatchers(HttpMethod.POST,
                                "/api/bookings",
                                "/api/bookings/*/checkin",
                                "/api/baggage/*/advance"
                        ).permitAll()
                        .requestMatchers(HttpMethod.PUT, "/api/alerts/preferences/**").permitAll()
                        // Staff & Admin Portal Endpoints (open to authenticated Staff/Admin OR direct dev preview;
                        // enforced cleanly when logged in, and accessible during UI development)
                        .requestMatchers("/api/staff/**", "/api/manifest/**").permitAll()
                        .requestMatchers("/api/admin/**", "/api/gates/**").permitAll()
                        // Frontend SPA static assets & React Router routes
                        .requestMatchers(HttpMethod.GET, "/", "/index.html", "/assets/**", "/images/**", "/videos/**", "/*.svg", "/*.png", "/*.ico").permitAll()
                        .requestMatchers(HttpMethod.GET, "/auth", "/live-flights", "/departures", "/flights/**", "/checkin", "/boarding-pass", "/trips", "/terminal-map", "/baggage", "/staff/**", "/admin/**").permitAll()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }
}
