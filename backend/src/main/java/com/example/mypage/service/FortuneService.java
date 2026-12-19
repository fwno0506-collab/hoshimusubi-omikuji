package com.example.mypage.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.mypage.dto.FortuneMemoForm;
import com.example.mypage.dto.FortuneResultResponse;
import com.example.mypage.entity.FortuneResult;
import com.example.mypage.entity.Member;
import com.example.mypage.repository.FortuneResultRepository;
import com.example.mypage.repository.MemberRepository;

/**
 * 占いを引く・履歴の一覧・詳細・メモ更新・削除を行う。
 * どの処理も、ログイン中の会員の結果だけを対象にする。
 */
@Service
public class FortuneService {

    // 運勢は大吉が少し出にくく、凶も少しだけ出るように重みを付けた並び
    private static final String[] FORTUNES = {
            "大吉", "吉", "吉", "中吉", "中吉", "小吉", "小吉", "末吉", "末吉", "凶"
    };

    private static final String[] MESSAGES = {
            "今日は小さな一歩が大きな流れになる日。迷ったら、まず動いてみよう。",
            "うれしい知らせが近づいているよ。笑顔でいると運が寄ってくる。",
            "いつもの場所に、いい出会いの種がある。周りをよく見てみて。",
            "焦らず進めば大丈夫。今日の積み重ねが明日の味方になる。",
            "好きなものを少し楽しむと、心に余裕が生まれる日。",
            "言葉をていねいに選ぶと、人との流れが良くなるよ。",
            "新しいことを一つ試すのに向いている日。失敗も経験になる。",
            "休むことも大事な仕事。温かい飲み物で一息つこう。",
            "忘れていたものが見つかるかも。身の回りを整えてみて。",
            "今日は慎重に。でも大丈夫、明日はまた新しい日が来る。"
    };

    private static final String[] LUCKY_ITEMS = {
            "丸いもの", "青いペン", "温かいお茶", "小さなメモ帳", "お気に入りの靴",
            "ハンカチ", "鍵", "本", "飴", "腕時計"
    };

    private static final String[] LUCKY_COLORS = {
            "金色", "空色", "桜色", "若葉色", "白", "紺色", "橙色", "紫色", "銀色", "赤"
    };

    private final FortuneResultRepository fortuneResultRepository;
    private final MemberRepository memberRepository;
    private final Random random = new Random();

    public FortuneService(FortuneResultRepository fortuneResultRepository, MemberRepository memberRepository) {
        this.fortuneResultRepository = fortuneResultRepository;
        this.memberRepository = memberRepository;
    }

    /** 占いを1回引いて、結果をデータベースに保存して返す（これが「登録」） */
    public FortuneResultResponse draw(String loginId) {
        Member member = findMemberOrThrow(loginId);
        int index = random.nextInt(FORTUNES.length);

        FortuneResult result = new FortuneResult();
        result.setFortuneDate(LocalDate.now());
        result.setFortune(FORTUNES[index]);
        result.setMessage(MESSAGES[index]);
        result.setLuckyItem(LUCKY_ITEMS[random.nextInt(LUCKY_ITEMS.length)]);
        result.setLuckyColor(LUCKY_COLORS[random.nextInt(LUCKY_COLORS.length)]);
        result.setMemo("");
        result.setCreatedAt(LocalDateTime.now());
        result.setMember(member);

        return FortuneResultResponse.from(fortuneResultRepository.save(result));
    }

    /** 履歴の一覧。キーワードがあれば運勢で絞り込む */
    public List<FortuneResultResponse> getHistory(String loginId, String keyword) {
        Member member = findMemberOrThrow(loginId);
        List<FortuneResult> results;
        if (keyword == null || keyword.isBlank()) {
            results = fortuneResultRepository.findByMemberOrderByCreatedAtDesc(member);
        } else {
            results = fortuneResultRepository
                    .findByMemberAndFortuneContainingOrderByCreatedAtDesc(member, keyword.trim());
        }
        List<FortuneResultResponse> responses = new ArrayList<>();
        for (FortuneResult result : results) {
            responses.add(FortuneResultResponse.from(result));
        }
        return responses;
    }

    public FortuneResultResponse getResult(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        return FortuneResultResponse.from(findResultOrThrow(id, member));
    }

    /** メモだけを更新する */
    public FortuneResultResponse updateMemo(String loginId, Long id, FortuneMemoForm form) {
        Member member = findMemberOrThrow(loginId);
        FortuneResult result = findResultOrThrow(id, member);
        result.setMemo(form.memo() == null ? "" : form.memo());
        return FortuneResultResponse.from(fortuneResultRepository.save(result));
    }

    public void deleteResult(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        fortuneResultRepository.delete(findResultOrThrow(id, member));
    }

    private Member findMemberOrThrow(String loginId) {
        return memberRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalStateException("会員が見つかりません: " + loginId));
    }

    // 他人の結果も「見つからない」として同じ 404 にする
    private FortuneResult findResultOrThrow(Long id, Member member) {
        return fortuneResultRepository.findByIdAndMember(id, member)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "占い結果が見つかりません"));
    }
}
