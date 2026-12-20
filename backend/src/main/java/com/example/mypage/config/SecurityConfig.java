package com.example.mypage.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CSRF 対策を有効にする（API も除外しない）。
                // spa() は React などの SPA 向けの設定で、次のように動く。
                //   1. サーバーがトークンを「XSRF-TOKEN」という Cookie に入れて渡す
                //   2. React がその値を「X-XSRF-TOKEN」ヘッダーに入れて POST する
                //   3. サーバーが Cookie とヘッダーの値を照らし合わせ、違えば 403 で拒否する
                .csrf(csrf -> csrf.spa())

                // ログイン状態の確認と、エラー時の応答（/error）は誰でも見られる。
                // Reactの画面そのもの（入口・紹介・使い方・ログイン画面と部品ファイル）も
                // ログイン前に表示する必要があるので許可する。守るのはAPI（/api/...）だけ。
                // /error を許可しないと、未ログイン時の CSRF エラー（403）が 401 に置き換わってしまう
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/status", "/api/ranking", "/error",
                                "/", "/index.html", "/guide", "/login", "/fortune", "/ranking",
                                "/history", "/history/*", "/assets/**", "/favicon.ico")
                        .permitAll()
                        .anyRequest().authenticated())

                // ログイン：POST /api/login に loginId と password を送る。
                // 画面遷移（リダイレクト）はせず、結果はステータスコードだけで返す（画面の切り替えは React が行う）
                //   成功 → 200、失敗（ID またはパスワードが違う）→ 401
                .formLogin(form -> form
                        .loginProcessingUrl("/api/login")
                        .usernameParameter("loginId")
                        .passwordParameter("password")
                        .successHandler((request, response, authentication) -> response
                                .setStatus(HttpStatus.OK.value()))
                        .failureHandler((request, response, exception) -> response
                                .setStatus(HttpStatus.UNAUTHORIZED.value())))

                // ログアウト：POST /api/logout。成功したら 200 を返すだけ
                .logout(logout -> logout
                        .logoutUrl("/api/logout")
                        .logoutSuccessHandler((request, response, authentication) -> response
                                .setStatus(HttpStatus.OK.value())))

                // 未ログインでログインが必要な API を呼んだら、ログイン画面へのリダイレクトではなく 401 を返す
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));

        return http.build();
    }

    /**
     * パスワードのハッシュ化に BCrypt を使う
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
