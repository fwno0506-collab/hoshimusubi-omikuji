package com.example.mypage.config;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.mypage.entity.Member;
import com.example.mypage.entity.Ranking2027;
import com.example.mypage.repository.MemberRepository;
import com.example.mypage.repository.Ranking2027Repository;

/**
 * 起動時に、初期会員を1人だけ作り、
 * 2027年最強運ランキング（576件）をデータベースへ入れる。
 * ログイン ID とパスワードはコードに書かず、.env の値を使う。
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private final String initialLoginId;
    private final String initialPassword;
    private final MemberRepository memberRepository;
    private final Ranking2027Repository rankingRepository;
    private final PasswordEncoder passwordEncoder;

    // ${キー:} の「:」のあとは、値がないときの既定値（ここでは空文字）
    public DataInitializer(
            @Value("${INITIAL_MEMBER_LOGIN_ID:}") String initialLoginId,
            @Value("${INITIAL_MEMBER_PASSWORD:}") String initialPassword,
            MemberRepository memberRepository,
            Ranking2027Repository rankingRepository,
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
        this.rankingRepository = rankingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        createInitialMemberIfNeeded();
        loadRankingIfNeeded();
    }

    private void createInitialMemberIfNeeded() {
        // すでに作成済みなら何もしない（.env のパスワードを変えても、既存の会員は変わらない）
        if (memberRepository.findByLoginId(initialLoginId).isPresent()) {
            return;
        }

        Member member = new Member();
        member.setLoginId(initialLoginId);
        // パスワードは BCrypt でハッシュ化してから保存する
        member.setPassword(passwordEncoder.encode(initialPassword));
        // 以下はデモ用の値（秘密の情報ではないのでコードに書いている）
        member.setName("サンプル 会員");
        member.setEmail("member@example.com");
        member.setBirthdate(LocalDate.of(1990, 4, 1));
        memberRepository.save(member);
    }

    /**
     * ランキングがまだ入っていなければ、CSVファイル（ranking2027.csv）から
     * 576件を読み込んでデータベースへ入れる。入っていれば何もしない。
     */
    private void loadRankingIfNeeded() throws IOException {
        if (rankingRepository.count() > 0) {
            return;
        }

        List<Ranking2027> rankings = new ArrayList<>();
        ClassPathResource csv = new ClassPathResource("ranking2027.csv");
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(csv.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean firstLine = true;
            while ((line = reader.readLine()) != null) {
                // 1行目は見出し（rank,zodiac,eto,blood）なので飛ばす
                if (firstLine) {
                    firstLine = false;
                    continue;
                }
                if (line.isBlank()) {
                    continue;
                }
                String[] columns = line.split(",");
                Ranking2027 ranking = new Ranking2027();
                ranking.setRankNo(Integer.parseInt(columns[0].trim()));
                ranking.setZodiac(columns[1].trim());
                ranking.setEto(columns[2].trim());
                ranking.setBlood(columns[3].trim());
                rankings.add(ranking);
            }
        }
        rankingRepository.saveAll(rankings);
    }
}
