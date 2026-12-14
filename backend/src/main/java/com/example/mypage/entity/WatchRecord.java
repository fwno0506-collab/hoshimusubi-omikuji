package com.example.mypage.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/**
 * 見守り記録（watch_record テーブル）
 */
@Entity
@Table(name = "watch_record")
@Getter
@Setter
public class WatchRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 対象者名（見守る相手の名前） */
    @Column(nullable = false, length = 50)
    private String targetName;

    /** 状態（例：元気、連絡なし） */
    @Column(nullable = false, length = 20)
    private String status;

    /** メモ（空でもよい） */
    @Column(length = 500)
    private String memo;

    /** 記録日時 */
    @Column(nullable = false)
    private LocalDateTime recordedAt;

    /**
     * この記録を書いた会員。
     * 1人の会員がたくさんの記録を持つので @ManyToOne（記録から見て「多対一」）。
     * テーブルには member_id という列で保存される
     */
    @ManyToOne
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;
}
