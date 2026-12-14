package com.example.mypage.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.mypage.entity.Member;
import com.example.mypage.entity.WatchRecord;

/**
 * 見守り記録の読み書き。
 * メソッド名のルールに沿って書くと、Spring Data JPA が SQL を自動で作ってくれる。
 */
public interface WatchRecordRepository extends JpaRepository<WatchRecord, Long> {

    // 会員の記録を、記録日時の新しい順にすべて取る
    List<WatchRecord> findByMemberOrderByRecordedAtDesc(Member member);

    // 会員の記録のうち、対象者名にキーワードを含むものを、記録日時の新しい順に取る
    // （Containing は「部分一致」の意味。SQL の LIKE '%キーワード%' になる）
    List<WatchRecord> findByMemberAndTargetNameContainingOrderByRecordedAtDesc(Member member, String keyword);

    // ID と会員の両方が一致する記録を1件取る（他人の記録は見つからない扱いになる）
    Optional<WatchRecord> findByIdAndMember(Long id, Member member);
}
