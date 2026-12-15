# 한국 음양력 변환

- 양력 1900년 1월 1일부터 2050년 12월 31일까지, 음력 1899년 12월 1일부터 2050년 11월 18일까지 변환한다.
- 달력의 기준은 출생 신고에 쓰는 한국 현지 날짜다. 경도 보정, 일주 변경 시각, 절기와 같은 명리 계산은 음양력 변환 이후 별도로 처리한다.
- `solarToLunar('2025-07-25')`의 결과는 `{ year: 2025, month: 6, day: 1, leap: true }`다. 이 객체를 그대로 `lunarToSolar`에 넣으면 원래 양력 날짜가 나온다. `leap`을 생략하면 평달이다.
- `lunarMonths(year)`는 해당 음력 연도에서 지원하는 달마다 `{ month, leap, days }`를 돌려준다. 2050년 11월은 지원 범위의 마지막 날인 18일로 제한한다.
- 존재하지 않는 날짜나 윤달, 범위 밖 날짜를 입력하면 `RangeError`가 발생한다.

## 출처와 변환 방식

[한국천문연구원](https://astro.kasi.re.kr/)의 기준을 따른다고 명시한 Jinil Lee의 [korean-lunar-calendar 0.4.0](https://www.npmjs.com/package/korean-lunar-calendar/v/0.4.0)에서 지원 구간의 모든 날을 순서대로 읽어 월별 일수와 윤달 여부를 추출했다. 원본 데이터에 [MIT 라이선스](./lunar-LICENSE.txt)가 적용된다. 한국천문연구원이 이 사이트나 명리 해석을 인증한 것은 아니다.

한 음력 연도를 문자열 하나로 나타낸다. 평달의 작은달과 큰달은 각각 0과 1, 윤달의 작은달과 큰달은 각각 S와 L이다. 윤달은 앞의 평달과 같은 월 번호를 쓴다. 첫 음력 연도는 12월부터 시작하며 마지막 X는 지원 기간이 끝나는 달의 첫 18일을 뜻한다. 각 달의 시작일은 1900년 1월 1일부터 월별 일수를 누적해 구한다. UTC는 날짜 사이의 일수를 세는 용도로만 쓴다.

## 검증

`node --test tests/lunar.test.js`로 달력의 일별 왕복 변환, 설과 추석, 2012년 한국 윤3월, 2025년 윤6월, 2033년 윤11월 및 입력 오류 사례를 검증한다.

초기 추출본과 원본 라이브러리의 양방향 변환 결과를 지원 구간 전체 55,152일에 대해 대조했다. 아래 코드는 개발용 임시 폴더에 원본 라이브러리 0.4.0과 이 프로젝트의 lunar.js를 준비한 뒤 ES 모듈로 실행할 수 있다. 배포 앱에는 외부 라이브러리 설치나 서버 요청이 필요 없다.

```js
import KoreanLunarCalendar from 'korean-lunar-calendar'
import { solarToLunar, lunarToSolar } from './lunar.js'
import assert from 'node:assert/strict'
const c = new KoreanLunarCalendar()
let count = 0
for (let t = Date.UTC(1900, 0, 1); t <= Date.UTC(2050, 11, 31); t += 86400000) {
  const iso = new Date(t).toISOString().slice(0, 10)
  assert.ok(c.setSolarDate(...iso.split('-').map(Number)))
  const { year, month, day, intercalation: leap } = c.getLunarCalendar()
  const lunar = { year, month, day, leap }
  assert.deepEqual(solarToLunar(iso), lunar)
  assert.equal(lunarToSolar(lunar), iso)
  assert.ok(c.setLunarDate(year, month, day, leap))
  const s = c.getSolarCalendar()
  assert.deepEqual([s.year, s.month, s.day], iso.split('-').map(Number))
  count++
}
console.log(count, '일 양방향 원본 대조 통과')
```
