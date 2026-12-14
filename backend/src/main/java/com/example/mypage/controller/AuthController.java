package com.example.mypage.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.mypage.dto.AuthStatusResponse;

/**
 * ログイン状態を返す API。
 * ログイン（POST /api/login）とログアウト（POST /api/logout）は
 * Spring Security が処理するので、ここには書かない（SecurityConfig を参照）。
 */
@RestController
public class AuthController {

    @GetMapping("/api/auth/status")
    public AuthStatusResponse status(@AuthenticationPrincipal UserDetails user) {
        // 未ログインのときは user が null になる
        if (user == null) {
            return new AuthStatusResponse(false, null);
        }
        return new AuthStatusResponse(true, user.getUsername());
    }
}
