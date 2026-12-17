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
 * ヒーローテンプレート（hero_template テーブル）
 */
@Entity
@Table(name = "hero_template")
@Getter
@Setter
public class HeroTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** テンプレートのタイトル */
    @Column(nullable = false, length = 100)
    private String title;

    /** テンプレートの説明（空でもよい） */
    @Column(length = 500)
    private String description;

    /** 種類（例：ヒーロー、カード） */
    @Column(nullable = false, length = 20)
    private String type;

    /** 動きの種類（例：昼から夜、動画、3Dカード） */
    @Column(name = "motion_type", nullable = false, length = 50)
    private String motionType;

    /** 状態（例：下書き、完成） */
    @Column(nullable = false, length = 20)
    private String status;

    /** 登録日時 */
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    /**
     * このテンプレートを作った会員。
     * 1人の会員がたくさんのテンプレートを持つので @ManyToOne（テンプレートから見て「多対一」）。
     * テーブルには member_id という列で保存される
     */
    @ManyToOne
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;
}
