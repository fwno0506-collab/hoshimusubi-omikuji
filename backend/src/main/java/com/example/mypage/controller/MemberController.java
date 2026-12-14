package com.example.mypage.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.mypage.dto.MemberForm;
import com.example.mypage.dto.MemberResponse;
import com.example.mypage.service.MemberService;

import jakarta.validation.Valid;

/**
 * ログイン中の会員の情報を表示・更新する API。
 * どの会員の情報かは、リクエストの値ではなくログイン情報（user）から決める。
 */
@RestController
// このクラスの API はすべて /api/member から始まる。
// 各メソッドの @GetMapping・@PostMapping には、その続きだけを書く
@RequestMapping("/api/member")
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    // GET /api/member
    @GetMapping
    public MemberResponse show(@AuthenticationPrincipal UserDetails user) {
        return memberService.getMemberInfo(user.getUsername());
    }

    // POST /api/member/update
    // @Valid を付けると、MemberForm に書いたルール（@NotBlank など）で入力値をチェックする。
    // ルールに違反していたら、このメソッドは呼ばれずに 400 エラーが返る
    @PostMapping("/update")
    public MemberResponse update(@AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody MemberForm form) {
        return memberService.updateMemberInfo(user.getUsername(), form);
    }
}
