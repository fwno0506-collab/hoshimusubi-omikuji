package com.example.mypage.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Reactの画面（SPA）の入口。
 * 公開URLではSpring BootがReactのビルド結果も配信するので、
 * 画面のURL（/loginや/historyなど）を直接開いたり再読み込みしたりしたときは、
 * Reactのindex.htmlを返して、画面の切り替えはReactに任せる。
 * API（/api/...）はここでは扱わない。
 */
@Controller
public class SpaController {

    @GetMapping({ "/", "/guide", "/login", "/fortune", "/history", "/history/{id}", "/ranking" })
    public String index() {
        return "forward:/index.html";
    }
}
