package com.example.mypage.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.mypage.entity.FortuneResult;
import com.example.mypage.entity.Member;

/**
 * 占い結果の読み書き。メソッド名から SQL が自動で作られる。
 */
public interface FortuneResultRepository extends JpaRepository<FortuneResult, Long> {

    List<FortuneResult> findByMemberOrderByCreatedAtDesc(Member member);

    // 運勢にキーワードを含む結果（例：「吉」で大吉・吉・中吉などをまとめて探せる）
    List<FortuneResult> findByMemberAndFortuneContainingOrderByCreatedAtDesc(Member member, String keyword);

    Optional<FortuneResult> findByIdAndMember(Long id, Member member);
}
