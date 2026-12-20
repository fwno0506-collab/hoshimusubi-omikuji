package com.example.mypage.service;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.example.mypage.entity.FortuneResult;

/**
 * 占いの声を作る。
 *
 * 声は、事前に録音した52個のmp3部品（運勢6・一言14・
 * ラッキーアイテム16・ラッキーカラー16）を、引いた結果に合わせて
 * 4つつないだもの。外部の音声エンジンは使わないので、
 * どの環境でも同じ声が出る。つないだmp3は
 * fortune_result.voice_mp3（LONGBLOB）に保存する。
 * 末吉の部品は「すえきち」と読む録音になっている。
 */
@Service
public class VoiceService {

    // 運勢の部品ファイル（読み上げは、だいきち／きち／ちゅうきち／しょうきち／すえきち／きょう）
    private static final Map<String, String> FORTUNE_PARTS = Map.of(
            "大吉", "fortune-daikichi.mp3",
            "吉", "fortune-kichi.mp3",
            "中吉", "fortune-chuukichi.mp3",
            "小吉", "fortune-shoukichi.mp3",
            "末吉", "fortune-suekichi.mp3",
            "凶", "fortune-kyou.mp3");

    // FortuneService の一言・アイテム・カラーと同じ並び（番号が部品ファイルの番号になる）
    private static final List<String> MESSAGES = List.of(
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
            "今日の小さな楽しみを、大事に味わってみよう。");

    private static final List<String> LUCKY_ITEMS = List.of(
            "丸いもの", "青いペン", "温かいお茶", "小さなメモ帳", "お気に入りの靴",
            "ハンカチ", "鍵", "本", "飴", "腕時計", "お守り", "星のキーホルダー",
            "温かい靴下", "小さな花", "木のスプーン", "ガラス玉");

    private static final List<String> LUCKY_COLORS = List.of(
            "金色", "空色", "桜色", "若葉色", "白", "紺色", "橙色", "紫色", "銀色", "赤",
            "水色", "桃色", "黄緑色", "茶色", "黒", "黄色");

    /** 結果に対応する4部品をつないで、1つのmp3のバイト列にする */
    public byte[] createVoiceMp3(FortuneResult result) {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            out.write(readPart(FORTUNE_PARTS.get(result.getFortune())));
            out.write(readPart(partName("message", MESSAGES.indexOf(result.getMessage()))));
            out.write(readPart(partName("item", LUCKY_ITEMS.indexOf(result.getLuckyItem()))));
            out.write(readPart(partName("color", LUCKY_COLORS.indexOf(result.getLuckyColor()))));
            return out.toByteArray();
        } catch (Exception e) {
            // 部品が読めないときは音声なしで保存し、画面はブラウザ読み上げになる
            return null;
        }
    }

    private String partName(String kind, int index) {
        if (index < 0) {
            throw new IllegalArgumentException("音声部品がありません: " + kind);
        }
        return String.format("%s-%02d.mp3", kind, index);
    }

    private byte[] readPart(String fileName) throws Exception {
        if (fileName == null) {
            throw new IllegalArgumentException("音声部品がありません");
        }
        try (InputStream in = getClass().getResourceAsStream("/voice-parts/" + fileName)) {
            if (in == null) {
                throw new IllegalStateException("音声部品が見つかりません: " + fileName);
            }
            return in.readAllBytes();
        }
    }
}
