package com.example.mypage.dto;

/** 占いを引くときに受け取る値（種類：おみくじ／タロット） */
public record FortuneDrawForm(String fortuneType) {
}
