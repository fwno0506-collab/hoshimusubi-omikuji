package com.example.mypage.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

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
            "今日は慎重に。でも大丈夫、明日はまた新しい日が来る。",
            "深呼吸を一つ。気持ちが整うと、見える景色が変わるよ。",
            "ありがとうを一つ伝えると、いい流れが戻ってくる日。",
            "好きな音楽を聴きながら歩くと、ひらめきが来るかも。",
            "今日の小さな楽しみを、大事に味わってみよう。"
    };

    // ラッキーアイテムは運勢とは別に、引くたびにランダムに選ぶ
    private static final String[] LUCKY_ITEMS = {
            "丸いもの", "青いペン", "温かいお茶", "小さなメモ帳", "お気に入りの靴",
            "ハンカチ", "鍵", "本", "飴", "腕時計", "お守り", "星のキーホルダー",
            "温かい靴下", "小さな花", "木のスプーン", "ガラス玉"
    };

    // ラッキーカラーも運勢とは別に、引くたびにランダムに選ぶ
    private static final String[] LUCKY_COLORS = {
            "金色", "空色", "桜色", "若葉色", "白", "紺色", "橙色", "紫色", "銀色", "赤",
            "水色", "桃色", "黄緑色", "茶色", "黒", "黄色"
    };


    // タロット大アルカナ22枚（名前、正位置の意味、逆位置の意味）
    private static final String[][] TAROT_CARDS = {
            { "愚者", "新しい旅の始まり。自由に一歩を踏み出そう。", "無計画になっていないか、一度立ち止まって考えよう。" },
            { "魔術師", "始める力がそろっている。自信を持って動こう。", "力の使いどころを見直すとき。焦らなくて大丈夫。" },
            { "女教皇", "静かに考えると答えが見えてくる日。", "考えすぎて動けなくなっていないか確認しよう。" },
            { "女帝", "豊かさとやさしさの日。身の回りを整えよう。", "甘えすぎ・頼りすぎに少し注意。" },
            { "皇帝", "決めて進める力が強い日。約束を守ろう。", "意地を張りすぎると流れが止まるかも。" },
            { "教皇", "信頼できる人の言葉が助けになる日。", "決まりに縛られすぎず、自分の考えも大事に。" },
            { "恋人", "心が通じ合う日。大事な選択は素直に。", "気持ちが揺れているとき。無理に決めなくてよい。" },
            { "戦車", "勢いよく前へ進める日。目標を決めて進もう。", "急ぎすぎに注意。方向を確かめてから進もう。" },
            { "力", "やさしい強さが効く日。落ち着いて向き合おう。", "力みすぎているかも。少し緩めて大丈夫。" },
            { "隠者", "一人で考える時間が宝になる日。", "閉じこもりすぎず、たまには人に話そう。" },
            { "運命の輪", "流れが変わる日。チャンスを逃さないで。", "流れがゆっくりな日。無理に変えようとしなくてよい。" },
            { "正義", "公平に判断できる日。バランスを取ろう。", "偏っていないか、もう一度見直そう。" },
            { "吊るされた男", "見方を変えると道が開ける日。", "我慢しすぎていないか、自分をいたわろう。" },
            { "死神", "終わりは新しい始まり。手放す勇気を。", "切り替えが進まない日。小さく始めてみよう。" },
            { "節制", "ちょうどよい加減が運を呼ぶ日。", "やりすぎ・足りなさのバランスを見直そう。" },
            { "悪魔", "誘惑に注意。でも楽しみはほどほどに。", "縛られていたものから離れられる日。" },
            { "塔", "思いがけない変化の日。慌てず受け止めよう。", "小さな揺れで済むかも。備えをしておこう。" },
            { "星", "希望が見える日。願いを言葉にしてみよう。", "自信が少し揺れる日。星は消えていないよ。" },
            { "月", "あいまいな日。直感を信じてゆっくり進もう。", "不安が晴れて、見通しが良くなる日。" },
            { "太陽", "明るく元気な日。素直に喜ぼう。", "元気が出にくい日。無理せず休もう。" },
            { "審判", "目覚めの日。過去の努力が実を結ぶ。", "決心がつかない日。もう少し時間を取ろう。" },
            { "世界", "完成と達成の日。よく頑張ったね。", "あと少しで完成。最後まで丁寧に進めよう。" }
    };

    private final FortuneResultRepository fortuneResultRepository;
    private final MemberRepository memberRepository;
    private final VoiceService voiceService;
    private final Random random = new Random();
    // 音声を作れなかった結果のid（画面が待たずにブラウザ読み上げへ切り替えるための合図）
    private final Set<Long> voiceFailedIds = ConcurrentHashMap.newKeySet();
    // 次のおみくじと、その声mp3を先に用意しておく置き場（会員ごと）。
    // 声の合成には数秒かかるので、引く前に作っておくとカード表示と声が合う。
    private final Map<String, PreparedFortune> preparedFortunes = new ConcurrentHashMap<>();

    private record PreparedFortune(FortuneResult result, CompletableFuture<byte[]> voiceFuture) {
    }

    public FortuneService(FortuneResultRepository fortuneResultRepository, MemberRepository memberRepository,
            VoiceService voiceService) {
        this.fortuneResultRepository = fortuneResultRepository;
        this.memberRepository = memberRepository;
        this.voiceService = voiceService;
    }

    /** 次のおみくじの結果と声mp3を、引く前に裏で用意しておく（履歴にはまだ入れない） */
    public void prepareNext(String loginId) {
        preparedFortunes.computeIfAbsent(loginId, id -> {
            FortuneResult result = makeResult(null, "おみくじ");
            CompletableFuture<byte[]> voiceFuture =
                    CompletableFuture.supplyAsync(() -> voiceService.createVoiceMp3(speechText(result)));
            return new PreparedFortune(result, voiceFuture);
        });
    }

    /** 占いを1回引いて、結果をデータベースに保存して返す（これが「登録」） */
    public FortuneResultResponse draw(String loginId, String fortuneType) {
        Member member = findMemberOrThrow(loginId);
        // 先に用意したおみくじがあれば、それを引いた結果として保存する
        if (!"タロット".equals(fortuneType)) {
            PreparedFortune prepared = preparedFortunes.remove(loginId);
            if (prepared != null) {
                FortuneResult result = prepared.result();
                result.setFortuneDate(LocalDate.now());
                result.setCreatedAt(LocalDateTime.now());
                result.setMember(member);
                if (prepared.voiceFuture().isDone()) {
                    result.setVoiceMp3(prepared.voiceFuture().join());
                }
                FortuneResult saved = fortuneResultRepository.save(result);
                if (!prepared.voiceFuture().isDone()) {
                    // まだ合成中なら、できあがり次第データベースへ付ける
                    attachVoiceWhenReady(saved.getId(), prepared.voiceFuture());
                } else if (saved.getVoiceMp3() == null) {
                    voiceFailedIds.add(saved.getId());
                }
                // 次に引く分も先に用意しておく
                prepareNext(loginId);
                return FortuneResultResponse.from(saved, voiceFailedIds.contains(saved.getId()));
            }
        }
        FortuneResult result = makeResult(member, fortuneType);
        FortuneResult saved = fortuneResultRepository.save(result);
        // 音声（まいの声）は作るのに時間がかかるので、裏で作って後から付ける。
        // エンジンが起動していないときは音声なしのままで、画面はブラウザ読み上げになる。
        createVoiceInBackground(saved);
        if (!"タロット".equals(fortuneType)) {
            prepareNext(loginId);
        }
        return FortuneResultResponse.from(saved);
    }

    /** 結果の中身をランダムに決める（保存は呼び出し側で行う） */
    private FortuneResult makeResult(Member member, String fortuneType) {
        FortuneResult result = new FortuneResult();
        result.setFortuneDate(LocalDate.now());
        result.setLuckyItem(LUCKY_ITEMS[random.nextInt(LUCKY_ITEMS.length)]);
        result.setLuckyColor(LUCKY_COLORS[random.nextInt(LUCKY_COLORS.length)]);
        result.setMemo("");
        result.setCreatedAt(LocalDateTime.now());
        result.setMember(member);

        if ("タロット".equals(fortuneType)) {
            // 大アルカナ22枚から1枚引き、正位置か逆位置かを決める
            String[] card = TAROT_CARDS[random.nextInt(TAROT_CARDS.length)];
            boolean upright = random.nextBoolean();
            result.setFortuneType("タロット");
            result.setFortune(card[0]);
            result.setCardPosition(upright ? "正位置" : "逆位置");
            result.setMessage(upright ? card[1] : card[2]);
        } else {
            int index = random.nextInt(FORTUNES.length);
            result.setFortuneType("おみくじ");
            result.setFortune(FORTUNES[index]);
            result.setCardPosition("");
            // 一言も運勢とは別にランダムに選ぶ
            result.setMessage(MESSAGES[random.nextInt(MESSAGES.length)]);
        }
        return result;
    }

    /** 結果の読み上げ音声（mp3）を裏で作り、できたらデータベースに保存する */
    private void createVoiceInBackground(FortuneResult result) {
        String text = speechText(result);
        Long id = result.getId();
        attachVoiceWhenReady(id, CompletableFuture.supplyAsync(() -> voiceService.createVoiceMp3(text)));
    }

    /** 声mp3ができあがったら、結果の行へ保存する（作れなければ失敗の合図を付ける） */
    private void attachVoiceWhenReady(Long id, CompletableFuture<byte[]> voiceFuture) {
        voiceFuture.thenAccept(mp3 -> {
            if (mp3 != null) {
                fortuneResultRepository.findById(id).ifPresent(saved -> {
                    saved.setVoiceMp3(mp3);
                    fortuneResultRepository.save(saved);
                });
            } else {
                // エンジンやffmpegが無いとき。画面は待たずにブラウザ読み上げで自動再生する
                voiceFailedIds.add(id);
            }
        });
    }

    /** 読み上げ文（画面のブラウザ読み上げと同じ文） */
    private String speechText(FortuneResult result) {
        String head = "タロット".equals(result.getFortuneType())
                ? "タロットは、" + result.getFortune() + "の" + result.getCardPosition() + "です。"
                : "今日の運勢は、" + fortuneReading(result.getFortune()) + "です。";
        return head + result.getMessage()
                + "ラッキーアイテムは" + result.getLuckyItem()
                + "、ラッキーカラーは" + result.getLuckyColor() + "です。";
    }

    // 運勢の読み方。表示は漢字のまま、読み上げだけ自然な読みにする（末吉は「すえきち」）
    private String fortuneReading(String fortune) {
        return switch (fortune) {
            case "大吉" -> "だいきち";
            case "吉" -> "きち";
            case "中吉" -> "ちゅうきち";
            case "小吉" -> "しょうきち";
            case "末吉" -> "すえきち";
            case "凶" -> "きょう";
            default -> fortune;
        };
    }

    /** 保存済み音声（mp3）。本人の結果で、音声があるときだけ返す（他人のものは404） */
    public byte[] getVoiceMp3(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        FortuneResult result = findResultOrThrow(id, member);
        if (result.getVoiceMp3() == null || result.getVoiceMp3().length == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "音声がありません");
        }
        return result.getVoiceMp3();
    }

    /** 履歴の一覧。キーワードがあれば運勢で絞り込む */
    public List<FortuneResultResponse> getHistory(String loginId, String keyword) {
        Member member = findMemberOrThrow(loginId);
        List<FortuneResult> results;
        if (keyword == null || keyword.isBlank()) {
            results = fortuneResultRepository.findByMemberOrderByCreatedAtDesc(member);
        } else {
            results = fortuneResultRepository
                    .findByMemberAndFortuneContainingOrMemberAndFortuneTypeContainingOrderByCreatedAtDesc(
                            member, keyword.trim(), member, keyword.trim());
        }
        List<FortuneResultResponse> responses = new ArrayList<>();
        for (FortuneResult result : results) {
            responses.add(FortuneResultResponse.from(result));
        }
        return responses;
    }

    public FortuneResultResponse getResult(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        FortuneResult result = findResultOrThrow(id, member);
        boolean voiceFailed = result.getVoiceMp3() == null && voiceFailedIds.contains(id);
        return FortuneResultResponse.from(result, voiceFailed);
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
