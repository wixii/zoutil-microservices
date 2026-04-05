package security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecuConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/outil").permitAll()
                        .requestMatchers(HttpMethod.GET, "/outil/recherche").permitAll()
                        .requestMatchers(HttpMethod.GET, "/outil/internal/owner/*/tool-ids").permitAll()
                        .requestMatchers(HttpMethod.GET, "/outil/*/status").permitAll()
                        .requestMatchers(HttpMethod.GET, "/outil/*").permitAll()

                        .requestMatchers(HttpMethod.POST, "/outil").permitAll()
                        .requestMatchers(HttpMethod.POST, "/outil/*/mark-unavailable").permitAll()
                        .requestMatchers(HttpMethod.POST, "/outil/*/mark-available").permitAll()

                        .requestMatchers(HttpMethod.PUT, "/outil/*").permitAll()
                        .requestMatchers(HttpMethod.DELETE, "/outil/*").permitAll()
                        .requestMatchers("/outil/utilisateur/**").permitAll()

                        .anyRequest().permitAll()
                )
                .formLogin(form -> form.disable());

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(Arrays.asList("Set-Cookie"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public org.springframework.web.client.RestTemplate restTemplate() {
        return new org.springframework.web.client.RestTemplate();
    }
}