package com.example.mypage.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.mypage.dto.FortuneDrawForm;
import com.example.mypage.dto.FortuneMemoForm;
import com.example.mypage.dto.FortuneResultResponse;
import com.example.mypage.service.FortuneService;

import jakarta.validation.Valid;

/**
 * 占いの API。どの会員の結果かはログイン情報から決める。
 */
@RestController
@RequestMapping("/api/fortunes")
public class FortuneController {

    private final FortuneService fortuneService;

    public FortuneController(FortuneService fortuneService) {
        this.fortuneService = fortuneService;
    }

    // GET /api/fortunes または GET /api/fortunes?keyword=吉
    @GetMapping
    public List<FortuneResultResponse> list(@AuthenticationPrincipal UserDetails user,
            @RequestParam(required = false) String keyword) {
        return fortuneService.getHistory(user.getUsername(), keyword);
    }

    // GET /api/fortunes/{id}
    @GetMapping("/{id}")
    public FortuneResultResponse show(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        return fortuneService.getResult(user.getUsername(), id);
    }

    // GET /api/fortunes/{id}/voice … 保存済みの読み上げ音声（本人の結果だけ）
    @GetMapping("/{id}/voice")
    public ResponseEntity<byte[]> voice(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        byte[] mp3 = fortuneService.getVoiceMp3(user.getUsername(), id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("audio/mpeg"))
                .body(mp3);
    }

    // POST /api/fortunes/prepare … 次のおみくじと声mp3を先に用意しておく
    @PostMapping("/prepare")
    public void prepare(@AuthenticationPrincipal UserDetails user) {
        fortuneService.prepareNext(user.getUsername());
    }

    // POST /api/fortunes/draw … 占いを引いて保存する（種類は おみくじ／タロット）
    @PostMapping("/draw")
    public FortuneResultResponse draw(@AuthenticationPrincipal UserDetails user,
            @RequestBody(required = false) FortuneDrawForm form) {
        String fortuneType = form == null ? "おみくじ" : form.fortuneType();
        return fortuneService.draw(user.getUsername(), fortuneType);
    }

    // POST /api/fortunes/{id}/update … メモを更新する
    @PostMapping("/{id}/update")
    public FortuneResultResponse update(@AuthenticationPrincipal UserDetails user, @PathVariable Long id,
            @Valid @RequestBody FortuneMemoForm form) {
        return fortuneService.updateMemo(user.getUsername(), id, form);
    }

    // POST /api/fortunes/{id}/delete
    @PostMapping("/{id}/delete")
    public void delete(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        fortuneService.deleteResult(user.getUsername(), id);
    }
}
