# 公開URL用（Render無料サービス）のイメージ。
# React（frontend）をビルドし、その成果物をSpring Bootの中に入れて、
# 画面もAPIも同じURL・同じサーバーで配信する。
# こうするとブラウザから見て同じ住所になるので、CORSやCookieの
# 別ドメイン問題が起きず、ログインとCSRFがローカルと同じ形で動く。

# --- 1. Reactをビルドする ---
FROM node:22-alpine AS frontend-build
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# --- 2. Spring Bootをビルドする（Reactの成果物を中に入れる） ---
FROM maven:3.9-eclipse-temurin-21 AS backend-build
WORKDIR /build
COPY backend/ ./backend/
COPY --from=frontend-build /build/frontend/dist/ ./backend/src/main/resources/static/
WORKDIR /build/backend
RUN mvn -q -DskipTests package

# --- 3. 実行用（Javaだけの小さいイメージ） ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
# 無料枠（メモリ512MB）でも落ちにくいよう、Javaの使うメモリに上限を付ける
ENV JAVA_TOOL_OPTIONS="-Xms128m -Xmx384m"
COPY --from=backend-build /build/backend/target/*.jar ./app.jar
# Renderが渡すPORTで待ち受ける（application.ymlのserver.portが読む）
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
