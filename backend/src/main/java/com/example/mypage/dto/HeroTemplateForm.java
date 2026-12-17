package com.example.mypage.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * テンプレートの登録・編集画面から送られてくる値
 * （POST /api/templates と POST /api/templates/{id}/update のリクエスト）
 */
public record HeroTemplateForm(
        @NotBlank @Size(max = 100) String title,
        // 説明は空でもよいので @NotBlank は付けない
        @Size(max = 500) String description,
        @NotBlank @Size(max = 20) String type,
        @NotBlank @Size(max = 50) String motionType,
        @NotBlank @Size(max = 20) String status) {
}
