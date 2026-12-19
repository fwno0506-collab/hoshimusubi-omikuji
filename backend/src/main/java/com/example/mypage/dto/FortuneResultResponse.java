package com.example.mypage.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.example.mypage.entity.FortuneResult;

/** 画面に返す占い結果（会員の情報は含めない） */
public record FortuneResultResponse(Long id, LocalDate fortuneDate, String fortuneType, String fortune,
        String cardPosition, String message,
        String luckyItem, String luckyColor, String memo, boolean hasVoice, LocalDateTime createdAt) {

    public static FortuneResultResponse from(FortuneResult result) {
        return new FortuneResultResponse(result.getId(), result.getFortuneDate(), result.getFortuneType(),
                result.getFortune(), result.getCardPosition(),
                result.getMessage(), result.getLuckyItem(), result.getLuckyColor(), result.getMemo(),
                result.getVoiceMp3() != null && result.getVoiceMp3().length > 0,
                result.getCreatedAt());
    }
}
