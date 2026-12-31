# 심플 클릭 애니메이션
 캔버스를 응용한 간단한 클릭 애니메이션입니다.

## 실행
* https://byongshintv.github.io/simple-click-animation

## 빌드
설치할 라이브러리가 없습니다. Node.js 24 이상만 있으면 됩니다.
```
npm run build    # dist 생성
npm run inspect  # src가 바뀔 때마다 다시 빌드
npm run server   # 빌드 후 http://localhost:8080 에서 실행
npm run deploy   # 커밋된 dist를 gh-pages 브랜치에 배포
```

## 변경이력
### 1.2v
 - 외부 라이브러리(anime-js, object-hash, webpack 등) 전부 제거, 같은 동작을 직접 구현

### 1.1v
 - 주기적으로 dependabot에게 알람 받는 현상 대응
 - 라이센스 추가
 - gh-pages 배포페이지 추가 