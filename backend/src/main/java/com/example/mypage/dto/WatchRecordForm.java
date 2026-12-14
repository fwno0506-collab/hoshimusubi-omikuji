package com.example.mypage.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 見守り記録の登録・編集画面から送られてくる値
 * （POST /api/watch-records と POST /api/watch-records/{id}/update のリクエスト）
 */
public record WatchRecordForm(
        @NotBlank @Size(max = 50) String targetName,
        @NotBlank @Size(max = 20) String status,
        // メモは空でもよいので @NotBlank は付けない
        @Size(max = 500) String memo,
        @NotNull LocalDateTime recordedAt) {
}
