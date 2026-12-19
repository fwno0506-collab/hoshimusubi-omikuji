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

    // 結果か種類にキーワードを含むもの（例：「吉」で大吉など、「タロット」でタロットだけ、「月」で月のカード）
    List<FortuneResult> findByMemberAndFortuneContainingOrMemberAndFortuneTypeContainingOrderByCreatedAtDesc(
            Member member, String keyword, Member member2, String keyword2);

    Optional<FortuneResult> findByIdAndMember(Long id, Member member);
}
