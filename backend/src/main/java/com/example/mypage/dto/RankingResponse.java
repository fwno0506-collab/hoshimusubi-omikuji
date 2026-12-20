package com.example.mypage.dto;

import com.example.mypage.entity.Ranking2027;

/** 画面に返すランキングの結果（順位と、選んだ組み合わせ） */
public record RankingResponse(int rank, String zodiac, String eto, String blood) {

    public static RankingResponse from(Ranking2027 ranking) {
        return new RankingResponse(ranking.getRankNo(), ranking.getZodiac(),
                ranking.getEto(), ranking.getBlood());
    }
}
