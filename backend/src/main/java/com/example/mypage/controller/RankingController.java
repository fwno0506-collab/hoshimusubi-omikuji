package com.example.mypage.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.mypage.dto.RankingResponse;
import com.example.mypage.repository.Ranking2027Repository;

/**
 * 2027年最強運ランキングの API。
 * 星座・干支・血液型を受け取って、データベースから順位を返す。
 * 見るだけなのでログインは要らない。
 */
@RestController
@RequestMapping("/api/ranking")
public class RankingController {

    private final Ranking2027Repository rankingRepository;

    public RankingController(Ranking2027Repository rankingRepository) {
        this.rankingRepository = rankingRepository;
    }

    // GET /api/ranking?zodiac=乙女座&eto=亥&blood=O
    @GetMapping
    public RankingResponse show(@RequestParam String zodiac,
            @RequestParam String eto,
            @RequestParam String blood) {
        return rankingRepository.findByZodiacAndEtoAndBlood(zodiac, eto, blood)
                .map(RankingResponse::from)
                // 組み合わせが見つからないときは 404
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "その組み合わせは見つかりませんでした"));
    }
}
