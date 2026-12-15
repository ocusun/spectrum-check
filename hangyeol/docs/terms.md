# 24절기 계산과 대조 방법

`terms.js`는 1899년 소한부터 2170년 동지까지 6,528개의 절기 시각을 제공합니다. 원본 천체력과 계산용 라이브러리는 정적 사이트에 포함하지 않습니다. 계산된 첫 시각과 이후의 시차를 초 단위 정수로 저장해, 브라우저가 열릴 때 밀리초 단위 시각으로 복원합니다.

## 절기의 정의

미국 NASA 제트추진연구소의 [DE440 천체력](https://ssd.jpl.nasa.gov/planets/eph_export.html)과 [Skyfield](https://rhodesmill.org/skyfield/)를 사용합니다. 지구 중심에서 본 태양의 겉보기 위치를 그 시각의 참황도·참춘분점 기준으로 변환합니다. 겉보기 황경이 소한 285°에서 시작해 15°씩 증가하여 목표 황경과 일치하는 시각을 지구시(TT) 기준으로 반복 계산합니다. 마지막 각도 잔차는 0.00000001° 미만입니다. 이는 계산을 멈추는 기준이며 출생 기록이나 예측의 정확도를 나타내지 않습니다.

- 입춘은 315°입니다. 명리의 절입 기준으로 쓰는 12개 절의 황경은 30으로 나눈 나머지가 15인 값입니다. 각 나라의 날짜와 시계 표시는 달라도 절입 순간은 같습니다.
- 1972년 이후에는 Skyfield 내장 윤초표로 협정세계시(UTC)로 바꿉니다. 1972년 이전에는 현재와 같은 윤초 체계가 없으므로 ΔT 추정값으로 구한 UT1을 당시 세계시의 근삿값으로 씁니다. 한국의 역사적 표준시와 서머타임 처리는 별도 단계입니다.
- 장래의 윤초나 표준시 제도 변경은 미리 알 수 없습니다. 내장 윤초표의 마지막 항목 이후에는 TT와 UTC의 차이를 69.184초로 고정한 추정 시각입니다. 새 윤초가 공고되면 시간 자료를 갱신해 다시 생성해야 합니다.
- 시각은 가까운 초로 반올림합니다. 분 단위 출생 기록이 절기와 같은 분이면 실제 출생 시점에 따라 두 결과가 모두 가능하므로 주의가 필요합니다.

## 검증

`tests/terms.test.js`는 모든 절기의 순서·황경·날짜 범위·간격을 확인합니다. 한국천문연구원 [역서](https://astro.kasi.re.kr/kor/almanac/pageView/26) 8쪽의 한국표준시 자료와도 대조합니다. 역서의 분 단위 표기와 표의 초 단위 계산값 사이의 허용 차이는 30초입니다.

- [2025년 역서 8쪽](https://astro.kasi.re.kr/file/astro_almanac_pdf/20250828102520786.pdf#page=8)
- [2026년 역서 8쪽](https://astro.kasi.re.kr/file/astro_almanac_pdf/20260325110341610.pdf#page=8)
- [2027년 역서 8쪽](https://astro.kasi.re.kr/file/astro_img/2027/00008.jpg)

## 표 재생성

Python 3.11의 독립된 가상 환경에서 프로젝트 루트를 현재 폴더로 두고 실행합니다. DE440 파일은 작업용 임시 폴더에 받습니다. 재생성 스크립트는 원본 SHA-256을 확인하고 `terms.js`만 다시 씁니다.

```sh
python3 -m pip install skyfield==1.55 jplephem==2.24 sgp4==2.27 numpy==2.3.5
workdir=$(mktemp -d)
curl -fSL https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/de440.bsp -o "$workdir/de440.bsp"
OPENBLAS_NUM_THREADS=1 python3 docs/terms-build.py "$workdir/de440.bsp"
node --test tests/terms.test.js
```

천체력 참고 문헌은 Park et al. (2021), [The JPL Planetary and Lunar Ephemerides DE440 and DE441](https://doi.org/10.3847/1538-3881/abd414)입니다. 이 대조는 절기 시각에 관한 검증이며, 사주 해석이나 미래 사건의 예측력을 검증하지 않습니다.
