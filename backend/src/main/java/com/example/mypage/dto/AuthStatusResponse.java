package com.example.mypage.dto;

/**
 * ログイン状態（GET /api/auth/status のレスポンス）
 *
 * @param loggedIn ログインしていれば true
 * @param loginId  ログイン中の会員のログイン ID（未ログインなら null）
 */
public record AuthStatusResponse(boolean loggedIn, String loginId) {
}
