package com.example.mypage.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/**
 * 占いの結果（fortune_result テーブル）。
 * 1人の会員がたくさんの結果を持つ（会員1対多）。
 */
@Entity
@Table(name = "fortune_result")
@Getter
@Setter
public class FortuneResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 占った日 */
    @Column(name = "fortune_date", nullable = false)
    private LocalDate fortuneDate;

    /** 占いの種類（おみくじ。過去の履歴の種類もそのまま残る） */
    @Column(name = "fortune_type", nullable = false, length = 20)
    private String fortuneType;

    /** 結果（大吉など。過去の履歴の結果もそのまま残る） */
    @Column(nullable = false, length = 30)
    private String fortune;

    /** 過去の履歴に残っている向き（おみくじのときは空） */
    @Column(name = "card_position", length = 10)
    private String cardPosition;

    /** 一言メッセージ */
    @Column(nullable = false, length = 200)
    private String message;

    /** ラッキーアイテム */
    @Column(name = "lucky_item", nullable = false, length = 50)
    private String luckyItem;

    /** ラッキーカラー */
    @Column(name = "lucky_color", nullable = false, length = 50)
    private String luckyColor;

    /** 「声で読む」音声（mp3のバイト列。音声が無いときは空） */
    @Lob
    @Column(name = "voice_mp3", columnDefinition = "LONGBLOB")
    private byte[] voiceMp3;

    /** 自分のメモ（あとから書ける） */
    @Column(length = 200)
    private String memo;

    /** 引いた日時 */
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    /** この結果を引いた会員 */
    @ManyToOne
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;
}
