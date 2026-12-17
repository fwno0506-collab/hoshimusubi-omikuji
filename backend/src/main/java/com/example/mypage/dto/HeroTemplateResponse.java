package com.example.mypage.dto;

import java.time.LocalDateTime;

import com.example.mypage.entity.HeroTemplate;

/**
 * 画面に返すヒーローテンプレート（会員の情報は含めない）
 */
public record HeroTemplateResponse(Long id, String title, String description, String type, String motionType,
        String status, LocalDateTime createdAt) {

    public static HeroTemplateResponse from(HeroTemplate template) {
        return new HeroTemplateResponse(template.getId(), template.getTitle(), template.getDescription(),
                template.getType(), template.getMotionType(), template.getStatus(), template.getCreatedAt());
    }
}
