package com.example.mypage.dto;

import java.time.LocalDate;

import com.example.mypage.entity.Member;

/**
 * 画面に返す会員情報（パスワードは含めない）
 */
public record MemberResponse(String loginId, String name, String email, LocalDate birthdate) {

    public static MemberResponse from(Member member) {
        return new MemberResponse(member.getLoginId(), member.getName(), member.getEmail(), member.getBirthdate());
    }
}
