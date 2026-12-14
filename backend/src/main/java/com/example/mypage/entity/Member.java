package com.example.mypage.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/**
 * 会員（members テーブル）
 */
@Entity
@Table(name = "members")
@Getter
@Setter
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** ログイン ID（同じ ID は登録できない） */
    @Column(nullable = false, unique = true)
    private String loginId;

    /** パスワード（BCrypt でハッシュ化した値。平文は保存しない） */
    @Column(nullable = false)
    private String password;

    private String name;

    private String email;

    private LocalDate birthdate;
}
