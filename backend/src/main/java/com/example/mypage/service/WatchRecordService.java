package com.example.mypage.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.mypage.dto.WatchRecordForm;
import com.example.mypage.dto.WatchRecordResponse;
import com.example.mypage.entity.Member;
import com.example.mypage.entity.WatchRecord;
import com.example.mypage.repository.MemberRepository;
import com.example.mypage.repository.WatchRecordRepository;

/**
 * 見守り記録の一覧・取得・登録・更新・削除を行う。
 * どの処理も、ログイン中の会員の記録だけを対象にする。
 */
@Service
public class WatchRecordService {

    private final WatchRecordRepository watchRecordRepository;
    private final MemberRepository memberRepository;

    public WatchRecordService(WatchRecordRepository watchRecordRepository, MemberRepository memberRepository) {
        this.watchRecordRepository = watchRecordRepository;
        this.memberRepository = memberRepository;
    }

    /**
     * 記録の一覧を、記録日時の新しい順に取得する。
     * キーワードが空なら全件、入っていれば対象者名にキーワードを含む記録だけを返す
     */
    public List<WatchRecordResponse> getRecords(String loginId, String keyword) {
        Member member = findMemberOrThrow(loginId);

        List<WatchRecord> records;
        if (keyword == null || keyword.isBlank()) {
            records = watchRecordRepository.findByMemberOrderByRecordedAtDesc(member);
        } else {
            records = watchRecordRepository.findByMemberAndTargetNameContainingOrderByRecordedAtDesc(member,
                    keyword.trim());
        }

        // エンティティを、画面に返す形（WatchRecordResponse）に1件ずつ詰め替える
        List<WatchRecordResponse> responses = new ArrayList<>();
        for (WatchRecord record : records) {
            responses.add(WatchRecordResponse.from(record));
        }
        return responses;
    }

    /**
     * 記録を1件取得する
     */
    public WatchRecordResponse getRecord(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        return WatchRecordResponse.from(findRecordOrThrow(id, member));
    }

    /**
     * フォームの値で記録を新しく登録する
     */
    public WatchRecordResponse createRecord(String loginId, WatchRecordForm form) {
        Member member = findMemberOrThrow(loginId);

        WatchRecord record = new WatchRecord();
        record.setTargetName(form.targetName());
        record.setStatus(form.status());
        record.setMemo(form.memo());
        record.setRecordedAt(form.recordedAt());
        // 記録の持ち主は、リクエストの値ではなくログイン中の会員にする
        record.setMember(member);

        WatchRecord saved = watchRecordRepository.save(record);
        return WatchRecordResponse.from(saved);
    }

    /**
     * 記録を、フォームの値で更新する
     */
    public WatchRecordResponse updateRecord(String loginId, Long id, WatchRecordForm form) {
        Member member = findMemberOrThrow(loginId);
        WatchRecord record = findRecordOrThrow(id, member);

        record.setTargetName(form.targetName());
        record.setStatus(form.status());
        record.setMemo(form.memo());
        record.setRecordedAt(form.recordedAt());

        WatchRecord saved = watchRecordRepository.save(record);
        return WatchRecordResponse.from(saved);
    }

    /**
     * 記録を削除する
     */
    public void deleteRecord(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        WatchRecord record = findRecordOrThrow(id, member);
        watchRecordRepository.delete(record);
    }

    // ログイン ID で会員を探す。見つからなければ例外を投げる
    private Member findMemberOrThrow(String loginId) {
        return memberRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalStateException("会員が見つかりません: " + loginId));
    }

    // ID と会員で記録を探す。見つからなければ 404 を返す。
    // 他人の記録も「見つからない」として同じ 404 にする（他人の記録があるかどうかを知られないため）
    private WatchRecord findRecordOrThrow(Long id, Member member) {
        return watchRecordRepository.findByIdAndMember(id, member)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "記録が見つかりません"));
    }
}
