package com.example.mypage.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.mypage.entity.Ranking2027;

/**
 * 2027年最強運ランキングの読み取り。
 * メソッド名から SQL が自動で作られる。
 */
public interface Ranking2027Repository extends JpaRepository<Ranking2027, Integer> {

    // 星座・干支・血液型の組み合わせで1件だけ探す
    Optional<Ranking2027> findByZodiacAndEtoAndBlood(String zodiac, String eto, String blood);
}
