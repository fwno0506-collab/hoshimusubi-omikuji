package com.example.mypage.service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * 「声で読む」音声を、AivisSpeech Engine（まい）で作って mp3 にする。
 *
 * 作った mp3 のバイト列は fortune_result.voice_mp3（LONGBLOB）に保存する。
 * エンジンや ffmpeg が無い環境では失敗を返し、占い自体はそのまま保存する。
 * その場合は画面側がブラウザの読み上げ機能で読む。
 */
@Service
public class VoiceService {

    private final String engineUrl;
    private final long speakerId;
    private final double speedScale;
    private final double pitchScale;
    private final String ffmpegPath;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    public VoiceService(
            @Value("${app.voice.engine-url:http://127.0.0.1:10101}") String engineUrl,
            @Value("${app.voice.speaker-id:1431611904}") long speakerId,
            @Value("${app.voice.speed-scale:1.05}") double speedScale,
            @Value("${app.voice.pitch-scale:0.03}") double pitchScale,
            @Value("${app.voice.ffmpeg-path:ffmpeg}") String ffmpegPath) {
        this.engineUrl = engineUrl;
        this.speakerId = speakerId;
        this.speedScale = speedScale;
        this.pitchScale = pitchScale;
        this.ffmpegPath = ffmpegPath;
    }

    /**
     * 読み上げ文から mp3 のバイト列を作る。
     * エンジンが無い・変換できないときは null（例外は投げない）。
     */
    public byte[] createVoiceMp3(String text) {
        try {
            byte[] wav = synthesizeWav(text);
            if (wav == null) {
                return null;
            }
            return convertWavToMp3(wav);
        } catch (Exception e) {
            // エンジンが起動していない等。占いは音声なしで保存し、画面はブラウザ読み上げになる
            return null;
        }
    }

    /** AivisSpeech Engine に読み上げてもらい、wav のバイト列を受け取る */
    private byte[] synthesizeWav(String text) throws Exception {
        // 1. audio_query で読み上げの設定（アクセントなど）を作ってもらう
        String encodedText = URLEncoder.encode(text, StandardCharsets.UTF_8);
        HttpRequest queryRequest = HttpRequest.newBuilder()
                .uri(URI.create(engineUrl + "/audio_query?text=" + encodedText + "&speaker=" + speakerId))
                .timeout(Duration.ofSeconds(30))
                .POST(HttpRequest.BodyPublishers.noBody())
                .build();
        HttpResponse<String> queryResponse = httpClient.send(queryRequest,
                HttpResponse.BodyHandlers.ofString());
        if (queryResponse.statusCode() != 200) {
            return null;
        }

        // まいの声の速さ・高さを設定する
        Map<String, Object> query = objectMapper.readValue(queryResponse.body(),
                new TypeReference<Map<String, Object>>() {
                });
        query.put("speedScale", speedScale);
        query.put("pitchScale", pitchScale);

        // 2. synthesis で音声（wav）を作ってもらう
        HttpRequest synthesisRequest = HttpRequest.newBuilder()
                .uri(URI.create(engineUrl + "/synthesis?speaker=" + speakerId))
                .timeout(Duration.ofSeconds(120))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(query)))
                .build();
        HttpResponse<byte[]> synthesisResponse = httpClient.send(synthesisRequest,
                HttpResponse.BodyHandlers.ofByteArray());
        if (synthesisResponse.statusCode() != 200 || synthesisResponse.body().length == 0) {
            return null;
        }
        return synthesisResponse.body();
    }

    /** ffmpeg コマンドで wav を mp3 に変換する（ffmpeg が無いときは null） */
    private byte[] convertWavToMp3(byte[] wav) throws Exception {
        Path wavFile = Files.createTempFile("fortune-voice-", ".wav");
        Path mp3File = Files.createTempFile("fortune-voice-", ".mp3");
        try {
            Files.write(wavFile, wav);
            Process process = new ProcessBuilder(ffmpegPath, "-y", "-v", "error",
                    "-i", wavFile.toString(),
                    "-codec:a", "libmp3lame", "-b:a", "64k",
                    mp3File.toString())
                    .redirectErrorStream(true)
                    .start();
            if (!process.waitFor(60, java.util.concurrent.TimeUnit.SECONDS)
                    || process.exitValue() != 0) {
                return null;
            }
            byte[] mp3 = Files.readAllBytes(mp3File);
            return mp3.length == 0 ? null : mp3;
        } finally {
            Files.deleteIfExists(wavFile);
            Files.deleteIfExists(mp3File);
        }
    }
}
