package com.example.mypage.config;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.mypage.entity.Member;
import com.example.mypage.repository.MemberRepository;

/**
 * 起動時に、初期会員を1人だけ作る。
 * ログイン ID とパスワードはコードに書かず、.env の値を使う。
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private final String initialLoginId;
    private final String initialPassword;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    // ${キー:} の「:」のあとは、値がないときの既定値（ここでは空文字）
    public DataInitializer(
            @Value("${INITIAL_MEMBER_LOGIN_ID:}") String initialLoginId,
            @Value("${INITIAL_MEMBER_PASSWORD:}") String initialPassword,
            MemberRepository memberRepository,
            PasswordEncoder passwordEncoder) {
        // 値がなければ、空のパスワードの会員を作らずに起動を止める
        if (initialLoginId.isBlank() || initialPassword.isBlank()) {
            throw new IllegalStateException(
                    "INITIAL_MEMBER_LOGIN_ID または INITIAL_MEMBER_PASSWORD が設定されていません。"
                            + ".env.example をコピーして .env を作り、値を設定してください。");
        }
        this.initialLoginId = initialLoginId;
        this.initialPassword = initialPassword;
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        // すでに作成済みなら何もしない（.env のパスワードを変えても、既存の会員は変わらない）
        if (memberRepository.findByLoginId(initialLoginId).isPresent()) {
            return;
        }

        Member member = new Member();
        member.setLoginId(initialLoginId);
        // パスワードは BCrypt でハッシュ化してから保存する
        member.setPassword(passwordEncoder.encode(initialPassword));
        // 以下はデモ用の値（秘密の情報ではないのでコードに書いている）
        member.setName("サンプル 制作者");
        member.setEmail("creator@example.com");
        member.setBirthdate(LocalDate.of(1990, 4, 1));
        memberRepository.save(member);
    }
}
