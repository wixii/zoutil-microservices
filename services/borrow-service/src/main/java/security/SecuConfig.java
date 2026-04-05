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
                        .requestMatchers(HttpMethod.POST, "/emprunt").permitAll()
                        .requestMatchers(HttpMethod.GET, "/emprunt/emprunter").permitAll()
                        .requestMatchers(HttpMethod.GET, "/emprunt/outil/*/date-emprunt").permitAll()
                        .requestMatchers(HttpMethod.GET, "/emprunt/outil/*/date-emprunt-full").permitAll()
                        .requestMatchers(HttpMethod.GET, "/emprunt/utilisateur/*/en-attente").permitAll()
                        .requestMatchers(HttpMethod.GET, "/emprunt/utilisateur/*/en-cours").permitAll()
                        .requestMatchers(HttpMethod.POST, "/emprunt/*/accepter").permitAll()
                        .requestMatchers(HttpMethod.POST, "/emprunt/*/refus").permitAll()
                        .requestMatchers(HttpMethod.POST, "/emprunt/finaliser/*").permitAll()
                        .anyRequest().permitAll()
                )
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable());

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
}