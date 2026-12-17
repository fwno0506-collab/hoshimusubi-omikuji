package com.example.mypage.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.mypage.entity.HeroTemplate;
import com.example.mypage.entity.Member;

/**
 * ヒーローテンプレートの読み書き。
 * メソッド名のルールに沿って書くと、Spring Data JPA が SQL を自動で作ってくれる。
 */
public interface HeroTemplateRepository extends JpaRepository<HeroTemplate, Long> {

    // 会員のテンプレートを、登録日時の新しい順にすべて取る
    List<HeroTemplate> findByMemberOrderByCreatedAtDesc(Member member);

    // 会員のテンプレートのうち、タイトルにキーワードを含むものを、登録日時の新しい順に取る
    // （Containing は「部分一致」の意味。SQL の LIKE '%キーワード%' になる）
    List<HeroTemplate> findByMemberAndTitleContainingOrderByCreatedAtDesc(Member member, String keyword);

    // ID と会員の両方が一致するテンプレートを1件取る（他人のテンプレートは見つからない扱いになる）
    Optional<HeroTemplate> findByIdAndMember(Long id, Member member);
}
