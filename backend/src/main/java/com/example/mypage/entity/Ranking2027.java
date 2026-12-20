package com.example.mypage.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/**
 * 2027年最強運ランキング（ranking_2027 テーブル）。
 * 12星座 × 12干支 × 4血液型 = 576通りの順位を入れておく。
 * 会員とは関係のない、見るだけのデータ。
 */
@Entity
@Table(name = "ranking_2027")
@Getter
@Setter
public class Ranking2027 {

    /** 順位（1〜576）。そのまま主キーにする */
    @Id
    @Column(name = "rank_no")
    private Integer rankNo;

    /** 星座（牡羊座など） */
    @Column(nullable = false, length = 10)
    private String zodiac;

    /** 干支（子・丑・寅…の1文字） */
    @Column(nullable = false, length = 2)
    private String eto;

    /** 血液型（A / B / O / AB） */
    @Column(nullable = false, length = 2)
    private String blood;
}
