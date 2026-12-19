package com.example.mypage.dto;

import jakarta.validation.constraints.Size;

/** メモの更新で受け取る値 */
public record FortuneMemoForm(@Size(max = 200) String memo) {
}
