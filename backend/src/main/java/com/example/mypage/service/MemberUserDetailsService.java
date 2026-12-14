package com.example.mypage.service;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.mypage.entity.Member;
import com.example.mypage.repository.MemberRepository;

/**
 * ログイン時に Spring Security から呼ばれ、ログイン ID で会員を探して返す。
 * パスワードが合っているかどうかの確認は Spring Security が行う。
 */
@Service
public class MemberUserDetailsService implements UserDetailsService {

    private final MemberRepository memberRepository;

    public MemberUserDetailsService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String loginId) throws UsernameNotFoundException {
        Member member = memberRepository.findByLoginId(loginId)
                .orElseThrow(() -> new UsernameNotFoundException("会員が見つかりません: " + loginId));
        return User.withUsername(member.getLoginId())
                .password(member.getPassword())
                .build();
    }
}
