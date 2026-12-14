package com.example.mypage.dto;

import java.time.LocalDateTime;

import com.example.mypage.entity.WatchRecord;

/**
 * 画面に返す見守り記録（会員の情報は含めない）
 */
public record WatchRecordResponse(Long id, String targetName, String status, String memo, LocalDateTime recordedAt) {

    public static WatchRecordResponse from(WatchRecord record) {
        return new WatchRecordResponse(record.getId(), record.getTargetName(), record.getStatus(),
                record.getMemo(), record.getRecordedAt());
    }
}
