# Spectrum Check

[성격 검사 시작하기](https://ocusun.github.io/spectrum-check/)

![내 성격은 어떤 모양일까?](assets/cover.png)

16유형과 빅파이브를 한 화면에서 비교하는 한국어 웹 앱입니다. 브라우저에서 채점하며, 실행에 빌드 도구나 외부 API가 필요하지 않습니다.

## 실행과 배포

저장소 루트에서 다음 명령을 실행하고 브라우저로 [로컬 페이지](http://localhost:3000/)를 엽니다. 자바스크립트 모듈을 불러오기 위해 HTTP 서버를 사용합니다.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

이 저장소에서는 `main`에서 개발하고 `gh-pages` 브랜치의 루트에서 GitHub Pages를 게시합니다. 변경 사항을 로컬 `main`에 커밋하고 테스트한 뒤 다음 명령으로 두 브랜치를 같은 버전으로 업데이트합니다.

```sh
git push origin main main:gh-pages
```

배포 결과는 [GitHub Actions](https://github.com/ocusun/spectrum-check/actions)에서 확인할 수 있습니다. 다른 도메인이나 저장소 이름을 쓸 때는 `index.html`의 `og:image` 주소도 바꿉니다. 앱의 나머지 리소스는 상대 경로로 연결됩니다.

Node.js 22 이상에서 아래 명령으로 채점, 분기, 해설, 비교 링크, 기록 관리를 테스트할 수 있습니다.

```sh
node --test tests/*.test.js
```

## 검사 흐름

1. 두 선택지 중 가까운 쪽을 고릅니다. 기본 16문항을 마치면 네 축별로 동점 여부를 확인합니다. 2대 2인 축에만 문항을 두 개씩 더 제시해 총 16~24문항을 묻습니다.
2. Mini-IPIP 20문항에 1~5점으로 답합니다. 전체 검사는 36~44문항입니다. 이전 문항으로 돌아가 응답을 바꾸면 분기를 다시 계산합니다.
3. 결과에서 네 선호 축, 빅파이브 오각형, 두 척도의 차이, 신경성 해설과 유형별 실천 팁을 확인합니다.
4. **친구와 비교하기**에서 링크를 복사합니다. 친구가 해당 링크로 검사를 마치거나 ‘내 기록’에서 결과를 열면 두 결과가 겹쳐 보입니다. 상대의 결과가 자동으로 돌아오지는 않습니다.
5. **결과 카드 저장**으로 본인 유형과 빅파이브 점수만 담은 1080×1920 PNG를 만듭니다.

## 수치 해석

| 지표 | 계산 방법 |
| --- | --- |
| 16유형 | E/I, N/S, T/F, J/P에서 각 극을 고른 비율입니다. 추가 문항 뒤에도 동률이면 E, N, T, J 쪽을 임시로 표기하고 동점인 축을 별도로 안내합니다. |
| 빅파이브 | 개방성(지성·상상력), 성실성, 외향성, 친화성, 신경성 순서입니다. 역문항은 6에서 응답값을 뺍니다. 각 4문항의 평균에서 1을 뺀 뒤 25를 곱해 반올림합니다. |
| 교차 비교 | E와 외향성, N과 개방성, T와 친화성 역점수(100 − 친화성), J와 성실성을 비교합니다. 두 점수가 50의 양쪽에 있고 차이가 30점 이상인 경우 해설을 강조합니다. 서로 다른 개념을 이해하기 위한 참고용 연결입니다. |
| 신경성 | 0~33점, 34~66점, 67~100점에 따라 다른 자기 성찰 문구를 제시합니다. |
| 응답 속도 | 850ms 미만 응답이 전체의 3분의 1 이상이면 안내합니다. |
| 일관성 | 역채점 후 정방향 문항 평균과 역방향 문항 평균의 차이가 2.5점 이상인 특성이 2개 이상이면 안내합니다. |

점수는 개인의 응답을 변환한 값입니다. 집단 백분위나 임상적 진단으로 해석할 수 없습니다. 교차 비교와 응답 패턴 기준은 이 앱의 안내용 기준이며 점수를 보정하지 않습니다. 16유형은 독자 문항으로 공식 MBTI®와 별개입니다. Mini-IPIP의 한국어 번역은 국내 규준이나 타당도 검증을 거치지 않았습니다.

## 저장 및 공유 범위

- 개별 답변과 시간은 검사 중에만 메모리에 둡니다. 브라우저가 저장을 허용하면 `localStorage`의 `spectrum-check:history:v1`에 날짜, 점수, 유형, 응답 패턴 표시를 최대 50건 보관합니다. 공용 기기에서는 **내 기록 → 기록 전체 삭제**를 이용하세요. 같은 출처에 있는 다른 페이지와 저장소가 공유될 수 있습니다.
- 재검사 결과는 23~37일 전 기록 중 30일에 가장 가까운 것과 비교합니다. 해당 기간에 기록이 없으면 직전 결과를 사용합니다.
- 공유 링크의 `#ref=` 뒤에는 버전 1바이트, 점수 9바이트, 오류 검사용 CRC-8 1바이트를 Base64URL로 담습니다. 브라우저가 이 부분을 호스팅 서버로 보내지 않습니다. 암호화나 본인 인증 기능은 없으므로 링크 소지자는 점수를 볼 수 있습니다. 로컬 기록을 지워도 공유 링크는 유효합니다.
- 광고, 분석 도구, 외부 폰트 요청, 결제, AI 리포트, 표본 전송을 포함하지 않습니다. GitHub Pages의 접속 기록은 [GitHub 개인정보 처리방침](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)을 따릅니다.

## 파일 안내

| 파일 | 역할 |
| --- | --- |
| `index.html`, `style.css` | 첫 화면, 모바일 레이아웃, 대화 상자와 보고서 스타일 |
| `data/questions.js`, `data/insights.js` | 문항과 채점 키, 유형 및 교차 비교 해설 |
| `js/app.js`, `js/engine.js` | 검사 흐름과 화면, 적응형 분기와 채점 |
| `js/chart.js`, `js/share.js` | SVG 그래프, 비교 링크, Canvas 결과 카드 |
| `js/storage.js` | 점수 인코딩과 검증, 기록 관리, 이전 결과 선택 |
| `assets/`, `tests/` | 자체 제작 일러스트, 공유 이미지, 폰트, 단위 테스트 |

## 출처

- [Mini-IPIP 공식 문항 및 채점표](https://ipip.ori.org/MiniIPIPKey.htm) · [IPIP 공개 사용 안내](https://ipip.ori.org/)
- Donnellan, Oswald, Baird & Lucas (2006). [The Mini-IPIP scales: Tiny-yet-effective measures of the Big Five factors of personality](https://doi.org/10.1037/1040-3590.18.2.192). *Psychological Assessment, 18*(2), 192–203.
- [SUIT](https://github.com/sunn-us/SUIT) 및 [Outfit](https://github.com/google/fonts/tree/main/ofl/outfit) 글꼴은 SIL Open Font License 1.1을 따릅니다. 각 라이선스 원문은 [SUIT](assets/SUIT-LICENSE.txt), [Outfit](assets/Outfit-LICENSE.txt)에서 확인할 수 있습니다.
