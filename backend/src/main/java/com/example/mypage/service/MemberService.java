package com.example.mypage.service;

import org.springframework.stereotype.Service;

import com.example.mypage.dto.MemberForm;
import com.example.mypage.dto.MemberResponse;
import com.example.mypage.entity.Member;
import com.example.mypage.repository.MemberRepository;

/**
 * 会員情報の取得・更新を行う。
 */
@Service
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    /**
     * ログイン ID で会員情報を取得する
     */
    public MemberResponse getMemberInfo(String loginId) {
        return MemberResponse.from(findMemberOrThrow(loginId));
    }

    /**
     * ログイン ID の会員情報を、フォームの値で更新する
     */
    public MemberResponse updateMemberInfo(String loginId, MemberForm form) {
        Member member = findMemberOrThrow(loginId);
        member.setName(form.name());
        member.setEmail(form.email());
        member.setBirthdate(form.birthdate());
        Member saved = memberRepository.save(member);
        return MemberResponse.from(saved);
    }

    // ログイン ID で会員を探す。見つからなければ例外を投げる
    private Member findMemberOrThrow(String loginId) {
        return memberRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalStateException("会員が見つかりません: " + loginId));
    }
}
