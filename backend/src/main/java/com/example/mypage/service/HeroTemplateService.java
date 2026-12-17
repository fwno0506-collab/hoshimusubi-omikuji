package com.example.mypage.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.mypage.dto.HeroTemplateForm;
import com.example.mypage.dto.HeroTemplateResponse;
import com.example.mypage.entity.HeroTemplate;
import com.example.mypage.entity.Member;
import com.example.mypage.repository.HeroTemplateRepository;
import com.example.mypage.repository.MemberRepository;

/**
 * ヒーローテンプレートの一覧・取得・登録・更新・削除を行う。
 * どの処理も、ログイン中の会員のテンプレートだけを対象にする。
 */
@Service
public class HeroTemplateService {

    private final HeroTemplateRepository heroTemplateRepository;
    private final MemberRepository memberRepository;

    public HeroTemplateService(HeroTemplateRepository heroTemplateRepository, MemberRepository memberRepository) {
        this.heroTemplateRepository = heroTemplateRepository;
        this.memberRepository = memberRepository;
    }

    /**
     * テンプレートの一覧を、登録日時の新しい順に取得する。
     * キーワードが空なら全件、入っていればタイトルにキーワードを含むテンプレートだけを返す
     */
    public List<HeroTemplateResponse> getTemplates(String loginId, String keyword) {
        Member member = findMemberOrThrow(loginId);

        List<HeroTemplate> templates;
        if (keyword == null || keyword.isBlank()) {
            templates = heroTemplateRepository.findByMemberOrderByCreatedAtDesc(member);
        } else {
            templates = heroTemplateRepository.findByMemberAndTitleContainingOrderByCreatedAtDesc(member,
                    keyword.trim());
        }

        // エンティティを、画面に返す形（HeroTemplateResponse）に1件ずつ詰め替える
        List<HeroTemplateResponse> responses = new ArrayList<>();
        for (HeroTemplate template : templates) {
            responses.add(HeroTemplateResponse.from(template));
        }
        return responses;
    }

    /**
     * テンプレートを1件取得する
     */
    public HeroTemplateResponse getTemplate(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        return HeroTemplateResponse.from(findTemplateOrThrow(id, member));
    }

    /**
     * フォームの値でテンプレートを新しく登録する
     */
    public HeroTemplateResponse createTemplate(String loginId, HeroTemplateForm form) {
        Member member = findMemberOrThrow(loginId);

        HeroTemplate template = new HeroTemplate();
        template.setTitle(form.title());
        template.setDescription(form.description());
        template.setType(form.type());
        template.setMotionType(form.motionType());
        template.setStatus(form.status());
        // 登録日時は、リクエストの値ではなく登録した時刻にする
        template.setCreatedAt(LocalDateTime.now());
        // テンプレートの持ち主は、リクエストの値ではなくログイン中の会員にする
        template.setMember(member);

        HeroTemplate saved = heroTemplateRepository.save(template);
        return HeroTemplateResponse.from(saved);
    }

    /**
     * テンプレートを、フォームの値で更新する
     */
    public HeroTemplateResponse updateTemplate(String loginId, Long id, HeroTemplateForm form) {
        Member member = findMemberOrThrow(loginId);
        HeroTemplate template = findTemplateOrThrow(id, member);

        template.setTitle(form.title());
        template.setDescription(form.description());
        template.setType(form.type());
        template.setMotionType(form.motionType());
        template.setStatus(form.status());

        HeroTemplate saved = heroTemplateRepository.save(template);
        return HeroTemplateResponse.from(saved);
    }

    /**
     * テンプレートを削除する
     */
    public void deleteTemplate(String loginId, Long id) {
        Member member = findMemberOrThrow(loginId);
        HeroTemplate template = findTemplateOrThrow(id, member);
        heroTemplateRepository.delete(template);
    }

    // ログイン ID で会員を探す。見つからなければ例外を投げる
    private Member findMemberOrThrow(String loginId) {
        return memberRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalStateException("会員が見つかりません: " + loginId));
    }

    // ID と会員でテンプレートを探す。見つからなければ 404 を返す。
    // 他人のテンプレートも「見つからない」として同じ 404 にする（他人のものがあるかどうかを知られないため）
    private HeroTemplate findTemplateOrThrow(Long id, Member member) {
        return heroTemplateRepository.findByIdAndMember(id, member)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "テンプレートが見つかりません"));
    }
}
