package com.example.mypage.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 会員情報の編集画面から送られてくる値（POST /api/member/update のリクエスト）
 */
public record MemberForm(
        @NotBlank @Size(max = 50) String name,
        @NotBlank @Email String email,
        @NotNull LocalDate birthdate) {
}
