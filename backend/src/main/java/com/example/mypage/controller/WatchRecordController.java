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

import com.example.mypage.dto.WatchRecordForm;
import com.example.mypage.dto.WatchRecordResponse;
import com.example.mypage.service.WatchRecordService;

import jakarta.validation.Valid;

/**
 * ログイン中の会員の見守り記録を一覧・表示・登録・更新・削除する API。
 * どの会員の記録かは、リクエストの値ではなくログイン情報（user）から決める。
 */
@RestController
// このクラスの API はすべて /api/watch-records から始まる
@RequestMapping("/api/watch-records")
public class WatchRecordController {

    private final WatchRecordService watchRecordService;

    public WatchRecordController(WatchRecordService watchRecordService) {
        this.watchRecordService = watchRecordService;
    }

    // GET /api/watch-records または GET /api/watch-records?keyword=山田
    // keyword は付けなくてもよい（required = false）。付けなければ null になる
    @GetMapping
    public List<WatchRecordResponse> list(@AuthenticationPrincipal UserDetails user,
            @RequestParam(required = false) String keyword) {
        return watchRecordService.getRecords(user.getUsername(), keyword);
    }

    // GET /api/watch-records/{id}
    // @PathVariable で、URL の {id} の部分を受け取る
    @GetMapping("/{id}")
    public WatchRecordResponse show(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        return watchRecordService.getRecord(user.getUsername(), id);
    }

    // POST /api/watch-records
    // @Valid を付けると、WatchRecordForm に書いたルール（@NotBlank など）で入力値をチェックする。
    // ルールに違反していたら、このメソッドは呼ばれずに 400 エラーが返る
    @PostMapping
    public WatchRecordResponse create(@AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody WatchRecordForm form) {
        return watchRecordService.createRecord(user.getUsername(), form);
    }

    // POST /api/watch-records/{id}/update
    @PostMapping("/{id}/update")
    public WatchRecordResponse update(@AuthenticationPrincipal UserDetails user, @PathVariable Long id,
            @Valid @RequestBody WatchRecordForm form) {
        return watchRecordService.updateRecord(user.getUsername(), id, form);
    }

    // POST /api/watch-records/{id}/delete
    // 戻り値はなし（成功すると中身が空の 200 が返る）
    @PostMapping("/{id}/delete")
    public void delete(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        watchRecordService.deleteRecord(user.getUsername(), id);
    }
}
