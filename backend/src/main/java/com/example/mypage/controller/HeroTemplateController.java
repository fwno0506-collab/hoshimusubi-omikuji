package com.example.mypage.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.mypage.dto.HeroTemplateForm;
import com.example.mypage.dto.HeroTemplateResponse;
import com.example.mypage.service.HeroTemplateService;

import jakarta.validation.Valid;

/**
 * ログイン中の会員のヒーローテンプレートを一覧・表示・登録・更新・削除する API。
 * どの会員のテンプレートかは、リクエストの値ではなくログイン情報（user）から決める。
 */
@RestController
// このクラスの API はすべて /api/templates から始まる
@RequestMapping("/api/templates")
public class HeroTemplateController {

    private final HeroTemplateService heroTemplateService;

    public HeroTemplateController(HeroTemplateService heroTemplateService) {
        this.heroTemplateService = heroTemplateService;
    }

    // GET /api/templates または GET /api/templates?keyword=昼
    // keyword は付けなくてもよい（required = false）。付けなければ null になる
    @GetMapping
    public List<HeroTemplateResponse> list(@AuthenticationPrincipal UserDetails user,
            @RequestParam(required = false) String keyword) {
        return heroTemplateService.getTemplates(user.getUsername(), keyword);
    }

    // GET /api/templates/{id}
    // @PathVariable で、URL の {id} の部分を受け取る
    @GetMapping("/{id}")
    public HeroTemplateResponse show(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        return heroTemplateService.getTemplate(user.getUsername(), id);
    }

    // POST /api/templates
    // @Valid を付けると、HeroTemplateForm に書いたルール（@NotBlank など）で入力値をチェックする。
    // ルールに違反していたら、このメソッドは呼ばれずに 400 エラーが返る
    @PostMapping
    public HeroTemplateResponse create(@AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody HeroTemplateForm form) {
        return heroTemplateService.createTemplate(user.getUsername(), form);
    }

    // POST /api/templates/{id}/update
    @PostMapping("/{id}/update")
    public HeroTemplateResponse update(@AuthenticationPrincipal UserDetails user, @PathVariable Long id,
            @Valid @RequestBody HeroTemplateForm form) {
        return heroTemplateService.updateTemplate(user.getUsername(), id, form);
    }

    // POST /api/templates/{id}/delete
    // 戻り値はなし（成功すると中身が空の 200 が返る）
    @PostMapping("/{id}/delete")
    public void delete(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        heroTemplateService.deleteTemplate(user.getUsername(), id);
    }
}
