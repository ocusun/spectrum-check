import { god, mainStem as roots, elements, name, han } from './engine.js'
import { analyzeNatal, analyzeInteraction, zodiacAffinity, scoreMonth } from './theory.js'

// 천간 십성은 큰 주제와 일, 지지 본기의 십성은 자원의 쓰임에 대응한 편집 기준이다.
// 각 행은 일진, 월운, 세운, 대운 순이다. 피해나 이익을 예측하지 않는다.
const periodIndex = new Map(['day', 'month', 'year', 'decade'].map((key, i) => [key, i]))
const themes = {
  비견: [
    [
      '나란히 걷는 날',
      '누군가의 속도가 신경 쓰인다면 내가 편하게 걸을 수 있는 보폭부터 살펴보세요.',
      '같은 과제를 동료와 각자 풀어 보고 서로 다른 대목을 찾아보세요.',
    ],
    [
      '내 몫을 정하는 달',
      '함께하는 일에서 어디까지 스스로 결정하고 싶은지 생각해 볼 때예요.',
      '역할이 겹치는 부분은 함께 결정할 일과 각자 맡을 일로 나눠 보세요.',
    ],
    [
      '내 기준으로 그린 지도',
      '올해의 성취를 어떤 말로 기록하고 싶은가요? 남의 기준을 잠시 내려놓고 내 답을 적어 보세요.',
      '한 해 동안 내 이름으로 끝까지 책임질 과제를 하나 골라 보세요.',
    ],
    [
      '독립과 동행의 균형',
      '혼자 힘으로 해내고 싶은 일과 동료가 있어 더 즐거운 일을 구별해 보세요.',
      '오래 가져갈 전문성 하나와 그 과정을 함께 나눌 동료를 떠올려 보세요.',
    ],
  ],
  겁재: [
    [
      '경쟁심이 알려 주는 것',
      '부러운 마음이 들었다면 상대의 어떤 점을 나도 갖고 싶은지 짚어 보세요.',
      '잘하는 사람에게 결과를 내기 전 가장 애쓴 부분을 물어보세요.',
    ],
    [
      '함께 쓰는 시간의 경계',
      '다른 사람의 부탁과 내 일정이 만나는 곳에 한 줄의 여백을 두세요.',
      '새 일을 맡기 전 지금 맡은 일 중 무엇을 미룰지 먼저 협의해 보세요.',
    ],
    [
      '서로를 키우는 경쟁',
      '나를 분발하게 하는 사람과 어떤 방식으로 배우고 싶은지 그려 보는 해예요.',
      '관심사가 같은 사람과 분기마다 작업을 보여 주는 자리를 만들어 보세요.',
    ],
    [
      '같이 일하는 법을 배우는 시간',
      '함께 무언가를 일굴 때 기여와 보람을 어떻게 나누고 싶은지 돌아보세요.',
      '동업이나 협업을 생각한다면 결정권과 각자의 책임을 먼저 글로 남겨 보세요.',
    ],
  ],
  식신: [
    [
      '손끝으로 완성하는 기쁨',
      '작은 것 하나라도 내 손으로 끝을 맺는 기쁨에 주목해 보세요.',
      '마무리가 가까운 일부터 골라 다른 사람이 바로 쓸 수 있게 다듬어 보세요.',
    ],
    [
      '즐거움이 습관이 되는 달',
      '한 번 더 해 보고 싶었던 일에 매주 같은 시간을 내어 주면 어떨까요?',
      '자주 만드는 결과물 하나를 골라 매주 한 부분씩 손봐 보세요.',
    ],
    [
      '꾸준함이 남기는 작품',
      '계절이 바뀔 때마다 조금씩 달라지는 솜씨를 기록해 보세요.',
      '작업 전후의 모습을 모아 연말에 펼쳐 볼 작은 작품집을 만들어 보세요.',
    ],
    [
      '오래 즐길 수 있는 기술',
      '시간 가는 줄 모르고 반복하는 일에 어떤 재주가 숨어 있는지 찾아보세요.',
      '배우고 익힌 기술을 다른 사람에게도 가르쳐 줄 수 있는 순서로 정리해 보세요.',
    ],
  ],
  상관: [
    [
      '익숙한 방식에 던지는 질문',
      '늘 그래 왔다는 말 뒤에 가려진 불편을 하나 찾아볼까요?',
      '바꾸고 싶은 절차가 있다면 한 단계를 덜어 낸 예시를 보여 주세요.',
    ],
    [
      '내 목소리를 다듬는 달',
      '전하고 싶은 이야기가 있다면 듣는 사람의 자리를 한 번 상상해 보세요.',
      '한 달 동안 짧은 글이나 발표로 생각을 공개하고 반응을 메모해 보세요.',
    ],
    [
      '다른 답을 만드는 해',
      '올해는 정해진 틀 안에서 미뤄 둔 아이디어를 꺼내 볼 만해요.',
      '작은 실험을 한 차례 진행하고 달라진 점과 그대로인 점을 기록해 보세요.',
    ],
    [
      '나만의 표현을 찾아서',
      '자꾸만 고쳐 쓰고 싶은 세상의 한 장면은 무엇인가요? 거기에 내 목소리의 실마리가 있어요.',
      '내 관점이 드러난 작업을 모아 시간이 흘러도 지키고 싶은 기준을 뽑아 보세요.',
    ],
  ],
  편재: [
    [
      '시야를 넓히는 작은 만남',
      '평소와 다른 곳에서 들은 이야기를 내 관심사와 이어 보세요.',
      '다른 분야의 사람이 비슷한 문제를 어떻게 풀었는지 사례 하나를 찾아보세요.',
    ],
    [
      '낯선 곳에서 찾는 접점',
      '흩어진 사람과 자원을 어떻게 연결할 수 있을지 살펴보는 달이에요.',
      '서로의 도움이 필요한 두 팀이 있다면 작은 협업부터 제안해 보세요.',
    ],
    [
      '가능성을 가려 보는 해',
      '눈길이 가는 기회가 여럿이라면 직접 확인해 보고 싶은 것부터 고르세요.',
      '새로운 분야에 시간을 크게 쓰기 전 현장에서 일하는 사람의 하루를 들어 보세요.',
    ],
    [
      '넓어진 무대에서 고르는 길',
      '새로운 경험을 쌓는 일과 이미 가진 자원을 돌보는 일의 균형을 생각해 보세요.',
      '분야가 달라져도 활용할 수 있는 경험을 모아 앞으로 시도할 역할을 그려 보세요.',
    ],
  ],
  정재: [
    [
      '작은 약속을 지키는 날',
      '이미 내 손에 있는 시간과 물건을 알뜰히 쓰는 데 마음을 기울여 보세요.',
      '뒤로 밀린 확인이나 정산을 하나 끝내고 상대에게 알려 주세요.',
    ],
    [
      '차곡차곡 쌓이는 신뢰',
      '반복해서 지킬 수 있는 약속이 무엇인지 내 생활에 비춰 보세요.',
      '자주 어긋나는 마감이 있다면 한 달간 실제로 걸린 시간을 재 보세요.',
    ],
    [
      '기반을 다지는 해',
      '지금 누리는 일상을 유지하려면 어떤 수고가 필요한지 살펴보세요.',
      '매번 처음부터 준비하는 일은 다음에도 쓸 수 있는 양식으로 남겨 보세요.',
    ],
    [
      '생활을 받치는 기둥',
      '오래 유지하고 싶은 하루의 모습을 그려 보면 무엇을 돌봐야 할지 정하기 쉬워요.',
      '지금 하는 일을 앞으로도 이어 가려면 어떤 조건이 필요한지 적어 보세요.',
    ],
  ],
  편관: [
    [
      '급한 가운데 고르는 한 가지',
      '여러 요구가 한꺼번에 오면 가장 먼저 손을 쓸 곳부터 가려 보세요.',
      '기한이 가까운 일에 필요한 도움을 구체적으로 요청해 보세요.',
    ],
    [
      '부담을 나눠 지는 달',
      '어려운 일에 도전하고 싶다면 혼자 감당할 범위부터 정해 보세요.',
      '큰 과제를 일주일 단위로 쪼개고 막혔을 때 의논할 사람을 정해 두세요.',
    ],
    [
      '어려운 일에 맞서는 연습',
      '긴장이 따르는 목표를 골랐다면 중간에 멈춰 방향을 살필 시점도 함께 잡아 두세요.',
      '가장 어려울 것으로 보이는 장면을 미리 그려 보고 작은 규모로 연습해 보세요.',
    ],
    [
      '책임의 무게를 다루는 힘',
      '어떤 어려움 앞에서는 기꺼이 나서고 싶은지 내 선택의 기준을 돌아보세요.',
      '책임이 커질수록 혼자 판단할 일과 함께 검토할 일을 명확히 나눠 보세요.',
    ],
  ],
  정관: [
    [
      '기준이 또렷해지는 날',
      '어떤 선택이 마음에 걸린다면 이미 서로 합의한 내용을 펼쳐 보세요.',
      '최종 확인을 맡은 사람과 완료 기준을 한 문장으로 맞춰 보세요.',
    ],
    [
      '서로 믿고 맡기는 한 달',
      '내 역할을 상대는 어떻게 이해하고 있는지 확인해 볼 만한 때예요.',
      '반복되는 회의에서 정한 일의 담당자와 확인 날짜만큼은 꼭 남겨 보세요.',
    ],
    [
      '역할에 의미를 더하는 해',
      '내가 맡은 자리에서 누가 어떤 도움을 기대하는지 헤아려 보세요.',
      '맡고 싶은 역할에 필요한 자격이나 경험을 살피고 준비 순서를 정해 보세요.',
    ],
    [
      '믿고 맡길 수 있는 사람',
      '오랜 시간이 지나도 사람들이 나를 어떤 사람으로 기억해 주면 좋을까요?',
      '판단이 엇갈렸던 일들을 돌아보고 다음 사람에게 전하고 싶은 원칙을 기록해 보세요.',
    ],
  ],
  편인: [
    [
      '잠시 멀리서 바라보기',
      '풀리지 않는 문제에서 한 걸음 물러나 낯선 각도로 바라보세요.',
      '당연하게 여긴 전제 하나를 뒤집어 보면 무엇이 달라지는지 적어 보세요.',
    ],
    [
      '호기심을 따라가는 달',
      '자꾸 눈에 밟히는 질문 하나를 골라 충분히 들여다볼 시간을 내어 주세요.',
      '평소 읽지 않던 분야의 책에서 내 일과 닿는 단서를 하나 찾아보세요.',
    ],
    [
      '깊이 파고드는 한 해',
      '무엇을 더 알고 싶어서 같은 곳을 맴돌고 있는지 살펴보세요.',
      '서로 다른 설명을 두 가지 모아 각 설명이 맞는 경우를 직접 확인해 보세요.',
    ],
    [
      '독특한 시선이 자라는 시간',
      '남들은 스쳐 가는 일인데 내게만 오래 남는 장면을 모아 보세요.',
      '오래 품어 온 의문을 하나 골라 탐구한 과정을 기록으로 남겨 보세요.',
    ],
  ],
  정인: [
    [
      '배운 것을 내 말로',
      '누군가 건네준 조언 가운데 지금 다시 읽고 싶은 말을 꺼내 보세요.',
      '새로 배운 내용을 덮어 두고 기억에 남은 부분을 내 말로 설명해 보세요.',
    ],
    [
      '배움의 리듬을 찾는 달',
      '기대어 배울 수 있는 사람이나 자료를 가까이에 두세요.',
      '매주 같은 시간에 배운 것을 돌아보고 다음에 물어볼 질문을 적어 보세요.',
    ],
    [
      '배움에 뿌리를 내리는 해',
      '앞으로 오래 쓰고 싶은 지식의 기초부터 차근히 살펴보세요.',
      '배울 과목 하나를 정하고 직접 써 보며 점검할 기회를 일정에 넣어 보세요.',
    ],
    [
      '배움을 이어 주는 사람',
      '내가 받았던 도움 중에 다른 누군가에게도 건네주고 싶은 것은 무엇인가요?',
      '처음 일을 시작했을 때 알았으면 좋았을 내용을 뒤에 올 사람을 위해 남겨 보세요.',
    ],
  ],
}

const resources = {
  비견: [
    '다른 사람을 따라 결제하기 전 나 혼자서도 고를 물건인지 생각해 보세요.',
    '모임에 쓸 돈과 혼자 즐길 돈을 따로 잡아 보세요.',
    '남과 비교하기 쉬운 지출 항목에서 내 만족의 기준을 정해 보세요.',
    '살면서 꼭 지키고 싶은 나만의 생활 수준을 구체적인 항목으로 적어 보세요.',
  ],
  겁재: [
    '여럿이 함께 낸 비용은 기억이 생생할 때 정리해 두세요.',
    '공동으로 쓰는 서비스의 이용 빈도와 비용 분담을 함께 확인해 보세요.',
    '가까운 사람과 비용을 나눌 큰 일정이 있다면 분담 기준을 미리 의논해 보세요.',
    '누군가와 살림을 합치거나 나눌 때 각자 결정할 수 있는 범위를 이야기해 보세요.',
  ],
  식신: [
    '오늘 쓴 돈 중에 생활을 가장 즐겁게 해 준 한 가지를 꼽아 보세요.',
    '즐겨 하는 취미에 한 달 동안 드는 돈을 재료비부터 차근히 세어 보세요.',
    '올해 자주 쓸 물건은 손질하기 쉬운지, 오래 쓸 수 있는지도 살펴보세요.',
    '오래 즐기고 싶은 활동에 드는 시간과 비용을 함께 가늠해 보세요.',
  ],
  상관: [
    '눈길을 끈 물건의 광고 문구를 가리고도 필요한지 살펴보세요.',
    '습관처럼 내는 요금 하나를 골라 내 쓰임에 맞게 바꿀 부분을 찾아보세요.',
    '작년과 비교해 쓰임이 달라진 비용이 있다면 그 이유부터 살펴보세요.',
    '배우고 만들고 표현하는 데 드는 비용 중 직접 해 보고 나서 정할 수 있는 것을 가려 보세요.',
  ],
  편재: [
    '특별한 제안에 눈이 간다면 처음 보이는 가격 외에 드는 비용도 물어보세요.',
    '평소와 다른 약속이 늘 때를 위해 교통비와 식사비에 여유를 남겨 보세요.',
    '해마다 달라지는 수입과 지출은 언제, 왜 달라졌는지도 기록해 보세요.',
    '새로운 일을 시작할 때와 중단할 때 각각 필요한 비용을 먼저 헤아려 보세요.',
  ],
  정재: [
    '오늘의 결제 내역과 영수증을 한 번 맞춰 보세요.',
    '매달 빠져나가는 돈 중 금액이나 날짜가 바뀐 항목을 확인해 보세요.',
    '일 년에 한두 번 내는 비용을 달력에 표시해 두세요.',
    '오래 유지할 집이나 물건은 처음 드는 돈과 매년 드는 돈을 구분해 보세요.',
  ],
  편관: [
    '마감이 임박한 결제는 기한과 청구 금액을 다시 확인해 보세요.',
    '갑작스러운 지출이 생기면 미뤄도 될 구매 목록부터 만들어 보세요.',
    '지난해 예상 밖으로 컸던 비용을 돌아보고 올해 미리 살필 일을 정해 보세요.',
    '생활 여건이 바뀌는 시기에 조정하기 쉬운 지출과 어려운 지출을 나눠 보세요.',
  ],
  정관: [
    '예약하기 전 취소와 변경 조건을 한 번 읽어 보세요.',
    '기한을 놓치기 쉬운 납부일에 알림을 설정해 보세요.',
    '자동으로 연장되는 서비스의 갱신 날짜와 요금을 모아 보세요.',
    '오랜 기간 비용이 드는 약속은 조건을 다시 검토할 때도 함께 정해 두세요.',
  ],
  편인: [
    '사용 후기를 볼 때 나와 비슷한 상황에서 쓴 사람의 이야기를 찾아보세요.',
    '구매를 고민한 물건 중 빌려서 먼저 써 볼 수 있는 게 있는지 알아보세요.',
    '거의 쓰지 않은 물건을 산 계기를 살펴 내 소비의 사각지대를 찾아보세요.',
    '관심사가 달라질 때마다 새로 드는 비용을 줄일 방법을 찾아보세요.',
  ],
  정인: [
    '새 책을 사기 전 가까운 도서관의 소장 목록도 살펴보세요.',
    '수강료를 결제하기 전 이미 갖고 있는 교재나 강의를 펼쳐 보세요.',
    '배움에 들인 돈이 실제로 어디에 쓰였는지 돌아보고 다음 과정을 정해 보세요.',
    '장기적인 배움에 필요한 학비 외에 시간과 이동 비용도 함께 따져 보세요.',
  ],
}

// 일지와 운의 지지가 만나는 양상을 관계의 질문으로 풀었다.
const meetings = {
  same: [
    '자주 나누는 대화에서 내가 늘 먼저 하는 말은 무엇인가요? 오늘은 상대의 첫마디를 기다려 보세요.',
    '가까운 사이에 반복되는 장면이 있다면 익숙한 내 반응부터 살펴보세요.',
    '올해도 이어 가고 싶은 둘만의 작은 습관을 함께 골라 보세요.',
    '오랜 관계 속에서 변하지 않은 내 모습과 달라진 모습을 나란히 적어 보세요.',
  ],
  pair: [
    '함께하고 싶은 일이 있다면 상대가 편한 시간부터 물어보세요.',
    '마음이 잘 맞는 사람과 이번 달에 함께 끝낼 작은 일을 정해 보세요.',
    '소중한 사람과 서로에게 어떤 방식으로 힘이 되고 싶은지 이야기해 보세요.',
    '삶의 방향을 함께 의논할 사람과 각자에게 꼭 필요한 혼자만의 시간도 이야기해 보세요.',
  ],
  clash: [
    '의견이 다를 때는 상대의 말을 내 말로 다시 짚고 맞게 이해했는지 물어보세요.',
    '서로의 일정이 엇갈린다면 한쪽이 계속 맞춰 오던 부분부터 조율해 보세요.',
    '가까운 사람과 각자 중요하게 여기는 변화가 무엇인지 번갈아 말해 보세요.',
    '사는 곳이나 일하는 방식이 달라져도 지키고 싶은 관계의 원칙을 나눠 보세요.',
  ],
  group: [
    '관심사가 비슷한 사람에게 요즘 재미있게 본 것을 하나 물어보세요.',
    '여럿이 모이는 자리에서 평소 말을 아끼는 사람에게도 의견을 청해 보세요.',
    '함께 이루고 싶은 일이 있다면 각자가 그 일에 끌린 이유를 먼저 들어 보세요.',
    '나이와 환경이 달라져도 함께 이어 가고 싶은 활동을 가까운 이들과 찾아보세요.',
  ],
  rest: [
    '소식이 궁금한 사람에게 지난번에 나눈 이야기의 뒷부분을 물어보세요.',
    '곁에 있어 고마웠던 순간을 하나 골라 그 사람에게 구체적으로 전해 보세요.',
    '올해 더 자주 만나고 싶은 사람과 계절마다 하고 싶은 일을 떠올려 보세요.',
    '내가 편히 마음을 여는 사람들의 공통점을 찾아 앞으로 맺을 인연의 기준으로 삼아 보세요.',
  ],
}

// 같은 십성의 날도 운의 지지에 따라 서로 다른 질문을 건넨다.
const prompts = [
  [
    '잠시 혼자 있고 싶을 때 나는 어떻게 신호를 보내나요?',
    '요즘 남들이 몰라줘도 차근차근 해 온 일이 있나요?',
    '시작해 보기 전부터 어렵다고 단정한 일은 무엇인가요?',
    '상대에게 듣고 싶었던 말을 내가 먼저 건넨다면 어떤 말일까요?',
    '하나로 묶어 생각했지만 따로 정해도 되는 일은 무엇인가요?',
    '충분히 생각했는데도 말로 꺼내지 못한 것이 있나요?',
    '내가 가장 활기차게 이야기하는 주제는 무엇인가요?',
    '더 보태기 전에 지금 있는 것으로 해 볼 일은 무엇인가요?',
    '갑자기 계획이 바뀌었을 때 유용했던 내 방법은 무엇인가요?',
    '작은 차이까지 신경 써서 뿌듯했던 순간은 언제인가요?',
    '내가 지키고 싶은 약속에 오늘 어떤 시간을 내어 줄 수 있나요?',
    '쉬어 가는 동안 문득 떠오른 생각은 무엇이었나요?',
  ],
  [
    '달력에 나만을 위한 빈칸을 남긴다면 언제가 좋을까요?',
    '한 달 뒤 작게라도 달라져 있으면 좋을 습관은 무엇인가요?',
    '이번 달에 처음으로 해 보고 싶은 일의 첫 단계는 무엇인가요?',
    '먼저 연락하고 싶은 사람이 있나요? 어떤 말로 시작할까요?',
    '일정표에서 굳이 이번 달에 끝내지 않아도 될 일은 무엇인가요?',
    '이달이 가기 전에 꼭 하고 싶은 이야기를 누구에게 전할까요?',
    '이번 달에 내 솜씨를 어디에서 한번 보여 주고 싶나요?',
    '이달에 새로 배운 것을 언제 다시 써 볼 수 있을까요?',
    '바쁜 날에도 지킬 수 있을 만큼 작은 계획은 무엇인가요?',
    '한 달간 조금씩 손보면 더 편해질 일상의 도구가 있나요?',
    '한 달에 한 번은 꼭 지키고 싶은 나와의 약속이 있나요?',
    '이번 달에 가장 푹 쉬고 싶은 하루를 어떻게 보내고 싶나요?',
  ],
  [
    '한 해가 지나도 잊고 싶지 않은 요즘의 마음은 무엇인가요?',
    '올해 꾸준히 해 보고 싶은 일은 어떤 방식으로 기록할까요?',
    '경험이 없어서 미룬 일 중 올해 가볍게 시도해 볼 만한 것은 무엇인가요?',
    '올해 가까워지고 싶은 사람과 어떤 계절을 함께 보내고 싶나요?',
    '올해 꼭 이루고 싶은 일에서 내 힘이 닿는 부분은 어디까지인가요?',
    '올해 주변에 알리고 싶은 내 생각을 한 문장으로 적는다면요?',
    '올해 가장 활기찬 내 모습을 어디에서 만나고 싶나요?',
    '작년에 배운 것 중 올해 내 생활에 보탬이 될 만한 것은 무엇인가요?',
    '계획이 바뀌어도 지키고 싶은 올해의 한 가지는 무엇인가요?',
    '올해를 마칠 때 내 손으로 무엇을 완성해 두고 싶나요?',
    '올해 꼭 시간을 내어 찾아가고 싶은 곳은 어디인가요?',
    '올해를 정리하는 편지를 쓴다면 어떤 말로 끝내고 싶나요?',
  ],
  [
    '이 시기를 건너는 나에게 어떤 말을 오래 남겨 주고 싶나요?',
    '십 년 동안 조금씩 익힌다면 무엇을 잘하고 싶나요?',
    '이 시기에 처음 도전해 보고 싶은 역할은 무엇인가요?',
    '어떤 다정함을 주고받는 사람으로 나이 들고 싶나요?',
    '삶의 여러 갈래 중 한동안 가장 마음을 쏟고 싶은 곳은 어디인가요?',
    '경험이 쌓일수록 더 자신 있게 말하고 싶은 주제는 무엇인가요?',
    '한창 몰입해 살아갈 때도 내 곁에 누가 있으면 좋을까요?',
    '이 시기의 경험을 누구에게 어떻게 나누고 싶나요?',
    '생활 환경이 바뀌어도 계속 써먹을 수 있는 내 강점은 무엇인가요?',
    '이 시기를 대표하는 결과물 하나를 남긴다면 어떤 모습일까요?',
    '살면서 오래 지키고 싶은 원칙을 한 가지 골라 본다면요?',
    '이 시기를 추억할 때 어떤 평범한 하루가 먼저 떠오르면 좋을까요?',
  ],
]

const stems = [
  '갑목(甲)',
  '을목(乙)',
  '병화(丙)',
  '정화(丁)',
  '무토(戊)',
  '기토(己)',
  '경금(庚)',
  '신금(辛)',
  '임수(壬)',
  '계수(癸)',
]
const branches = [
  '자(子)',
  '축(丑)',
  '인(寅)',
  '묘(卯)',
  '진(辰)',
  '사(巳)',
  '오(午)',
  '미(未)',
  '신(申)',
  '유(酉)',
  '술(戌)',
  '해(亥)',
]
const concepts = {
  비견: '자립',
  겁재: '경쟁과 분담',
  식신: '꾸준한 표현',
  상관: '틀을 깨는 표현',
  편재: '넓은 교류',
  정재: '생활 관리',
  편관: '도전',
  정관: '책임',
  편인: '남다른 탐구',
  정인: '배움과 돌봄',
}
function encounter(a, b) {
  if (a === b) return 'same'
  if ((a + b) % 12 === 1) return 'pair'
  if (Math.abs(a - b) === 6) return 'clash'
  // 삼합 집단의 두 지지만 확인한다. 나머지 지지의 존재나 합화 여부는 판단하지 않는다.
  if ((a - b) % 4 === 0) return 'group'
  return 'rest'
}

function reasonFor(day, transit, index, main, base, meeting) {
  const period = ['일진', '월운', '세운', '대운'][index]
  const first =
    '일간 ' +
    stems[day.s] +
    ' 기준으로 ' +
    period +
    '의 천간 ' +
    stems[transit.s] +
    '에서 ' +
    main +
    '의 주제인 ' +
    concepts[main] +
    '에 주목했어요.'
  const detail = {
    same: '같은 글자가 겹쳐 익숙한 관계에 눈을 돌렸어요.',
    pair: '육합의 짝이라 서로 손발을 맞추는 데 초점을 뒀어요.',
    clash: '서로 마주 보는 육충이라 차이를 조율하는 쪽으로 읽었어요.',
    group: '같은 삼합에 속한 두 글자라 공통 관심사를 짚었어요.',
    rest: '육합이나 육충의 짝이 아니어서 평소의 소통을 짚었어요.',
  }
  const money =
    '돈의 쓰임은 운의 지지에서 중심이 되는 ' +
    stems[roots[transit.b]] +
    '의 십성인 ' +
    base +
    '에 비춰 봤어요.'
  const join = [1, 2, 4, 8, 10].includes(day.b) ? '과' : '와'
  const topic = [1, 2, 4, 8, 10].includes(transit.b) ? '은' : '는'
  const relation = '일지 ' + branches[day.b] + join + ' 운의 지지 ' + branches[transit.b] + topic
  return [first, relation, detail[meeting], money].join(' ')
}


const STAGE_TONE = {
  장생: '새로운 흐름이 막 시작되는 출발점이라 호기심과 배움으로 문을 여는 시기예요.',
  목욕: '감수성과 호기심이 예민해지며 주변 시선이나 분위기의 변화를 크게 느끼는 때예요.',
  관대: '자신감이 붙고 나만의 색깔을 바깥으로 드러내기 시작하는 성장의 자리예요.',
  건록: '스스로의 실력과 성실함이 가장 안정적으로 보상을 받는 탄탄한 시기예요.',
  제왕: '에너지가 정점에 올라 주도권을 쥐고 추진력을 발휘하기 좋지만 과욕만 경계하면 돼요.',
  쇠: '무작정 달리기보다 그동안 쌓은 경험과 노하우를 정리하며 내실을 다지는 원숙한 때예요.',
  병: '체력이나 집중력이 분산되기 쉬워 무리한 확장보다 선택과 집중이 필요한 흐름이에요.',
  사: '겉의 소란을 줄이고 생각의 깊이를 더하며 다음 판을 조용히 설계하는 때예요.',
  묘: '흩어진 자원과 결과를 갈무리해 안으로 단단히 저장하는 수렴의 시기예요.',
  절: '이전의 방식이 일단락되고 새로운 국면으로 전환할 여백이 열리는 자리예요.',
  태: '아직 겉으로 드러나지 않은 구상과 가능성이 마음속에서 조용히 자라는 때예요.',
  양: '새로운 역할이나 환경을 맞이하기 전 기반을 기르고 숨을 고르는 준비의 자리예요.',
}

const ELEMENT_DOMAIN = [
  '목(木) 기운이 보태져 기획과 시작, 성장의 활력이 살아납니다.',
  '화(火) 기운이 보태져 표현력과 추진력, 관계의 온기가 살아납니다.',
  '토(土) 기운이 보태져 중심을 잡고 기반을 다지는 안정감이 커집니다.',
  '금(金) 기운이 보태져 결단력과 기준, 마무리하는 힘이 또렷해집니다.',
  '수(水) 기운이 보태져 지혜와 유연성, 깊이 있는 통찰이 살아납니다.',
]

const ELEMENT_HEALTH = [
  '목(木) 기운 균형을 위해 눈의 피로와 어깨·근육 긴장, 간 컨디션을 가볍게 챙겨 주세요.',
  '화(火) 기운 균형을 위해 수면 리듬과 심박·순환 관리, 과열된 스트레스 해소가 중요해요.',
  '토(土) 기운 균형을 위해 위장·소화기 리듬과 규칙적인 식사 습관을 지키는 편이 안전해요.',
  '금(金) 기운 균형을 위해 호흡기·기관지 보습과 피부 건조, 목·관절 스트레칭을 챙겨 주세요.',
  '수(水) 기운 균형을 위해 충분한 수분 섭취와 하체 보온, 깊은 숙면으로 체력을 아껴 주세요.',
]

const ELEMENT_WEALTH_STYLE = [
  {
    fields: '콘텐츠 기획·교육·브랜딩·디자인·스타트업 등 새 판을 키우는 분야',
    leak: '흥미가 생긴 새 프로젝트나 장비에 성급히 지출하는 패턴',
  },
  {
    fields: '마케팅·홍보·미디어·커뮤니티·강의·이벤트 등 사람과 시선이 모이는 분야',
    leak: '분위기나 감정에 휩쓸린 즉흥 소비와 모임 지출',
  },
  {
    fields: '부동산·공간 운영·중개·유통·데이터 관리·컨설팅 등 신뢰를 쌓는 분야',
    leak: '지인 부탁이나 거절하기 어려운 보증·대납 지출',
  },
  {
    fields: '금융·회계·IT 엔지니어링·법률·품질 관리·전문 기술 등 기준이 명확한 분야',
    leak: '한 번에 큰 결정을 내리는 집중 투자나 과감한 교체 비용',
  },
  {
    fields: 'IT·플랫폼·무역·리서치·전략 기획·창작·광고 등 흐름을 읽는 분야',
    leak: '기분 전환용 소비와 충동적인 단기 투자',
  },
]

const YEAR_MOTTO = {
  비견: ['독립자강(獨立自强)', '내 기준과 페이스를 세워 스스로 판을 주도하는 해'],
  겁재: ['동주공제(同舟共濟)', '경쟁 속에서 자극을 얻고 현명한 협업으로 크는 해'],
  식신: ['수적천석(水滴穿石)', '꾸준한 실력과 일상의 루틴이 확실한 결과로 쌓이는 해'],
  상관: ['파구혁신(破舊革新)', '익숙한 틀을 깨고 나만의 아이디어로 돌파구를 여는 해'],
  편재: ['광개토지(廣開土地)', '활동 무대와 인맥이 넓어지며 새 기회가 들어오는 해'],
  정재: ['적토성산(積土成山)', '들인 노력만큼 정직한 보상과 안정이 차곡차곡 쌓이는 해'],
  편관: ['전화위복(轉禍爲福)', '부담스러운 과제를 넘어 한 단계 더 단단해지는 해'],
  정관: ['명실상부(名實相符)', '성실한 태도와 신뢰가 직함·평가·명예로 돌아오는 해'],
  편인: ['온고지신(溫故知新)', '남다른 시선과 깊이 있는 탐구가 나만의 무기가 되는 해'],
  정인: ['후적박발(厚積薄發)', '배움과 귀인의 도움으로 다음 도약의 뿌리를 내리는 해'],
}

const GOD_WORK = {
  비견: '주체성이 강해져 남의 눈치보다 내가 세운 기준대로 밀고 나가는 힘이 커집니다. 다만 동료와 역할이 겹칠 수 있으니 권한과 책임을 미리 선 긋는 편이 깔끔해요.',
  겁재: '주변의 경쟁 구도나 공동 프로젝트가 활발해지며 자극을 받는 시기입니다. 무리한 동업이나 자금 분산은 피하고, 실력을 나누며 시너지를 낼 수 있는 협업을 고르세요.',
  식신: '꾸준한 실행력과 전문성이 결과물로 이어지는 흐름입니다. 화려한 한 방보다 매일 쌓이는 루틴과 성실한 아웃풋이 평가와 보상으로 돌아와요.',
  상관: '기존의 관행이나 틀을 깨는 아이디어와 표현력이 돋보입니다. 다만 직설적인 말이나 성급한 비판은 마찰을 부를 수 있으니 대안과 근거를 함께 제시하면 설득력이 배가돼요.',
  편재: '활동 반경이 넓어지고 새로운 시장이나 부수적인 기회, 인맥을 통한 정보 교류가 늘어납니다. 들어오는 기회를 모두 쥐려 하기보다 실현 가능한 핵심 1~2건에 집중하는 것이 유리해요.',
  정재: '들인 시간과 노력만큼 정직한 대가가 따르는 안정적인 흐름입니다. 성실한 관리와 꼼꼼한 계약·수치 점검이 신뢰와 실질적인 이익을 지켜 줘요.',
  편관: '책임과 압박이 커지거나 까다로운 과제를 맡게 될 수 있지만, 이를 넘기면 위상이 한 단계 올라갑니다. 혼자 다 짊어지기보다 우선순위를 나누고 원칙대로 대응하세요.',
  정관: '조직 내 질서, 명예, 평가와 직결되는 운이 들어옵니다. 약속과 절차를 지키는 태도가 승진이나 공식적인 인정, 좋은 평판으로 이어지기 쉬워요.',
  편인: '남다른 통찰과 기획력, 남들이 놓치는 틈새 감각이 살아납니다. 다만 생각이 너무 많아 실행이 늦어질 수 있으니 작은 결과물부터 세상에 내놓는 편이 좋아요.',
  정인: '배움, 자격, 문서, 윗사람이나 기관의 도움을 받기 좋은 흐름입니다. 조급하게 움직이기보다 공부하고 자격을 갖추며 든든한 지원군을 확보하는 데 힘을 쓰세요.',
}

const GOD_MONEY = {
  비견: '지출과 분담이 겹치기 쉬운 구조라 공동 지출이나 지인 간 금전 거래에는 분명한 선을 두는 편이 안전합니다.',
  겁재: '예상치 못한 경조사나 지출, 경쟁 비용이 생길 수 있습니다. 현금 여유를 넉넉히 확보하고 충동적인 지출을 막는 방어가 우선이에요.',
  식신: '자신의 기술·콘텐츠·꾸준한 작업에서 안정적인 현금 흐름이 만들어집니다. 부업이나 장기적인 수익 파이프라인을 다지기에 적합해요.',
  상관: '아이디어와 말솜씨, 새로운 시도가 수익으로 연결될 수 있지만 변동 폭도 큽니다. 초기 투자 비용을 작게 잡아 리스크를 관리하세요.',
  편재: '큰 흐름의 자금 운용이나 거래 기회가 열립니다. 다만 들어오는 만큼 나가는 속도도 빠를 수 있으니 계약서와 손익 분기점을 냉정히 따져야 해요.',
  정재: '고정 수입과 저축, 알뜰한 자산 관리가 빛을 발합니다. 무리한 고수익 투자보다 확실한 현금 흐름과 지출 통제가 자산을 불려 줍니다.',
  편관: '세금이나 고정비, 계약 조건을 점검하게 되는 때입니다. 외형을 키우기보다 부채나 불필요한 비용을 정리해 재무 체력을 다지는 편이 나아요.',
  정관: '안정적인 급여, 공식 계약, 제도권 내 거래에서 신뢰를 바탕으로 한 수입이 유지됩니다. 투명한 기록과 정직한 절차가 재산을 지켜 줍니다.',
  편인: '특수 정보나 전문 지식, 틈새 아이디어를 활용한 수익을 모색하기 좋습니다. 다만 검증되지 않은 소문이나 급한 투자 권유는 한 번 더 의심하세요.',
  정인: '문서·부동산·장기 적립이나 교육 투자가 어울리는 시기입니다. 당장의 현금 회전보다 자산의 가치를 높이고 지키는 전략이 유리해요.',
}

// 괄호 주석(예: 임수(壬), 정관(12운성 양))을 제거한 뒤 마지막 한글의 받침을 정확히 판별
function hasBatchim(word) {
  if (!word) return false
  const cleaned = word.replace(/\([^)]*\)/g, '').trim()
  if (!cleaned) return false
  for (let i = cleaned.length - 1; i >= 0; i--) {
    const ch = cleaned.charCodeAt(i)
    if (ch >= 0xac00 && ch <= 0xd7a3) return (ch - 0xac00) % 28 !== 0
  }
  return false
}
const josa = (word, a, b) => word + (hasBatchim(word) ? a : b)

function summarizeRelations(inter) {
  const notes = []
  if (inter.stemCombines.length) {
    notes.push(inter.stemCombines.map((x) => `${josa(x.target, '과', '와')} ${x.name}`).join(', '))
  }
  if (inter.stemClashes.length) {
    notes.push(inter.stemClashes.map((x) => `${josa(x.target, '과', '와')} ${x.name}`).join(', '))
  }
  if (inter.sixCombines.length) {
    notes.push(inter.sixCombines.map((x) => `${josa(x.target, '과', '와')} ${x.name}`).join(', '))
  }
  if (inter.clashes.length) {
    notes.push(inter.clashes.map((x) => `${josa(x.target, '과', '와')} ${x.name}`).join(', '))
  }
  if (inter.trios.length) {
    notes.push(inter.trios.map((x) => `${x.name} ${x.kind}`).join(', '))
  }
  if (inter.hyungs.length) {
    notes.push(inter.hyungs.map((x) => `${josa(x.target, '과', '와')} ${x.name}`).join(', '))
  }
  if (inter.isVoid) {
    notes.push('일주 기준 공망(空亡) 작용')
  }
  return notes
}

function matchedElements(transitEl, favorable) {
  const uniq = [...new Set(transitEl.filter((e) => favorable.includes(e)))]
  return uniq
}

const DIRECTION_BY_EL = ['동쪽', '남쪽', '가까운 생활권', '서쪽', '북쪽']

export function fortune(natal, transit, period) {
  const index = periodIndex.get(period)
  if (index === undefined) throw new RangeError('운세의 기간을 확인해 주세요.')
  const { day } = natal
  const main = god(day.s, transit.s)
  const base = god(day.s, roots[transit.b])
  const meeting = encounter(day.b, transit.b)
  const [title, overviewBase, workBase] = themes[main][index]
  const nInfo = analyzeNatal(natal)
  const inter = analyzeInteraction(natal, transit)
  const matched = matchedElements(inter.transitEl, nInfo.favorable)
  const relNotes = summarizeRelations(inter)

  const overview =
    overviewBase +
    ' ' +
    STAGE_TONE[inter.stage] +
    (matched.length
      ? ` 내 사주에 잘 맞는 ${matched.map((e) => elements[e]).join('·')} 기운이 보태져 흐름을 타기 한결 수월합니다.`
      : '')

  const work =
    workBase +
    ' ' +
    GOD_WORK[main] +
    (inter.rootedInNatal ? ' 이번 운의 주제가 타고난 잠재력과 잘 연결되어 실제 성과로 이어지기 좋아요.' : '')

  const love =
    meetings[meeting][index] +
    (relNotes.length
      ? ' 타고난 사주와 기운이 맞물리는 시기라 주변과의 호흡 조율이 중요한 포인트가 돼요.'
      : '')

  const money = resources[base][index] + ' ' + GOD_MONEY[base]

  const extraReason = [
    `12운성은 ${inter.stage}에 놓여 있으며`,
    relNotes.length ? `원국과의 작용(${relNotes.join('; ')})을 함께 살폈어요.` : '원국에 큰 충·형이 없어 무난한 순환으로 읽었어요.',
  ].join(' ')

  return {
    title,
    overview,
    work,
    love,
    money,
    action: prompts[index][transit.b],
    reason: reasonFor(day, transit, index, main, base, meeting) + ' ' + extraReason,
  }
}

const MONTH_OPENERS_HELP = [
  (el, g1, g2) => `내 사주에 꼭 맞는 ${el} 기운이 들어오며 ${g1}·${g2}의 흐름이 매끄럽게 살아나는 달이에요.`,
  (el, g1, g2) => `기다리던 ${el} 기운이 보태져 ${g1}의 추진력과 ${g2}의 현실 감각이 좋은 합을 이룹니다.`,
  (el, g1, g2) => `필요한 ${el} 기운이 채워지면서 ${g1}·${g2} 방면으로 막혀 있던 일에 숨통이 트이는 시기예요.`,
]

const MONTH_OPENERS_STEADY = [
  (g1, g2, stage) => `${josa(g1, '과', '와')} ${g2}(${stage})의 기운이 들어와 무리한 확장보다 지금 하는 일의 완성도를 높이기 좋아요.`,
  (g1, g2, stage) => `${josa(g1, '과', '와')} ${g2}(${stage}) 흐름 속에서 속도를 살짝 늦추고 내실을 다지면 오히려 득이 커지는 달이에요.`,
  (g1, g2, stage) => `${g1}의 에너지가 ${josa(g2, '으로', '로')}(${stage}) 이어지며, 기본기와 루틴을 지킬수록 안정감이 돋보이는 시기입니다.`,
]

const MONTH_CLASH_LINES = [
  (label) => `${josa(label, '이', '가')} 걸려 일정이 갑자기 바뀌거나 의견이 부딪힐 수 있으니, 중요한 계약이나 결정은 하루 여유를 두세요.`,
  (label) => `${josa(label, '이', '가')} 작용해 주변 변화가 크게 느껴질 수 있어요. 감정적으로 반응하기보다 사실 확인을 먼저 하는 편이 안전합니다.`,
  (label) => `${josa(label, '이', '가')} 들어와 기존 방식이 흔들릴 수 있지만, 낡은 습관이나 비효율을 정리할 좋은 계기로 삼아 보세요.`,
]

const MONTH_COMBINE_LINES = [
  (label) => `${josa(label, '이', '가')} 이루어져 반가운 제안이나 협업, 마음을 나눌 좋은 인연의 소식이 닿기 쉬워요.`,
  (label) => `${josa(label, '이', '가')} 맞물려 주변의 협조를 얻기 수월하니 혼자 고민하던 일을 함께 풀어 보세요.`,
  (label) => `${josa(label, '이', '가')} 자연스럽게 이어져 대화와 거래가 부드럽게 풀리고 신뢰가 쌓이는 흐름입니다.`,
]

const MONTH_HYUNG_LINES = [
  (label) => `${label}의 영향으로 사소한 디테일에서 피로가 쌓일 수 있으니 문서·약속과 컨디션을 꼼꼼히 챙기세요.`,
  (label) => `${label} 기운이 있어 서두르면 실수가 나오기 쉬워요. 체크리스트로 한 번 더 점검하면 무난히 넘깁니다.`,
]

export function yearReport(natal, year, yearPillar, monthlyPillars) {
  const nInfo = analyzeNatal(natal)
  const yInter = analyzeInteraction(natal, yearPillar)
  const me = stems[natal.day.s]
  const yName = name(yearPillar) + '(' + han(yearPillar) + ')'
  const yRel = summarizeRelations(yInter)
  const [mottoHanja, mottoEasy] = YEAR_MOTTO[yInter.stemGod]

  const needLabel = nInfo.favorable.map((e) => elements[e]).join('·')
  const yMatched = matchedElements(yInter.transitEl, nInfo.favorable)
  const yHelps = yMatched.length > 0

  const balanceLine = (() => {
    const parts = []
    if (nInfo.missing.length) {
      parts.push(`타고난 사주에 ${nInfo.missing.map((e) => elements[e]).join('·')} 기운이 비어 있고`)
    }
    if (nInfo.unhelpfulExcess.length) {
      parts.push(`${nInfo.unhelpfulExcess.map((e) => elements[e]).join('·')} 기운은 강한 편이라`)
    }
    if (!parts.length) {
      return `오행의 큰 치우침은 적지만 ${needLabel} 기운을 챙겨 줄 때 가장 편안하게 풀리는 구성이에요.`
    }
    return `${parts.join(', ')} ${needLabel} 기운으로 균형을 맞춰 주는 것이 핵심이에요.`
  })()

  const diagnosis = {
    motto: mottoHanja,
    summary: `${mottoHanja} — ${mottoEasy}`,
    body:
      `${josa(me, '을', '를')} 타고난 ${nInfo.climateEasy}의 ${nInfo.strengthEasy} 기질입니다. ` +
      `${balanceLine} ` +
      `${year}년 ${yName} 한 해는 ${josa(yInter.stemGod, '과', '와')} ${josa(yInter.branchGod, '이', '가')} 함께 움직이며, ` +
      (yHelps
        ? `내 사주에 꼭 필요한 ${yMatched.map((e) => elements[e]).join('·')} 기운을 직접 채워 주어 막혔던 흐름에 숨통이 트이는 해예요.`
        : `기존의 강점을 잘 조절하고 부족한 ${needLabel} 기운을 스스로 챙기며 균형을 잡아 가는 해예요.`),
    basis: `에너지 ${nInfo.strength}(${nInfo.score}점) · 계절 온도 ${nInfo.climate} · 채울 오행 ${needLabel} · 세운 ${yName} (${yInter.stemGod}/${yInter.branchGod}, 12운성 ${yInter.stage}${yRel.length ? ', ' + yRel.join(' · ') : ''})`,
  }

  const overview =
    `${year}년은 ${yInter.stemGod}의 주제와 ${yInter.branchGod}의 현실적 기반이 함께 움직이는 해입니다. ` +
    `${STAGE_TONE[yInter.stage]} ` +
    (yInter.stemCombines.length
      ? `${yInter.stemCombines.map((x) => `${x.easy} 자리와 ${josa(x.name, '이', '가')}`).join(', ')} 이어져 새로운 인연이나 계약, 역할 변화가 자연스럽게 찾아올 수 있어요. `
      : '') +
    (yInter.clashes.length
      ? `${yInter.clashes.map((x) => `${x.easy} 자리에 ${josa(x.name, '이', '가')}`).join(', ')} 걸려 익숙했던 환경이나 방식을 점검하고 새롭게 정리하는 전환점이 분명하게 드러납니다. `
      : yInter.sixCombines.length
        ? `${yInter.sixCombines.map((x) => `${x.easy} 자리에 ${josa(x.name, '이', '가')}`).join(', ')} 들어와 주변과의 결속과 실질적인 협력이 탄탄해집니다. `
        : `타고난 사주와 큰 충돌이 적어 내 페이스를 지키며 차근차근 계획을 실행하기 좋아요. `) +
    (yInter.isVoid
      ? `다만 올해는 비움의 기운(공망)이 함께 들어오므로, 거창한 목표보다 눈앞의 실질적인 결과와 내실을 먼저 챙기는 태도가 필요합니다.`
      : `안쪽에 숨어 있던 ${yInter.hidden.map((h) => h.god).join('·')} 기운이 계절마다 차례로 드러나므로, 월별 리듬을 타면 성과가 또렷해져요.`)

  // 12개월 실제 월운 분석 + 점수 산출
  const monthAnalyses = monthlyPillars.map((m, idx) => {
    const mInter = analyzeInteraction(natal, m.pillar)
    const matched = matchedElements(mInter.transitEl, nInfo.favorable)
    const mRels = summarizeRelations(mInter)
    const score = scoreMonth(nInfo, mInter)
    return { ...m, idx, inter: mInter, matched, helps: matched.length > 0, rels: mRels, score }
  })

  // 입춘(2월) ~ 소서(7월) = 전반기, 입추(8월) ~ 이듬해 소한(1월) = 후반기
  const firstMonths = monthAnalyses.slice(0, 6)
  const secondMonths = monthAnalyses.slice(6, 12)

  // 좋은 달과 주의할 달이 절대 겹치지 않도록 점수·충돌 기준 분리 선별
  const pickHighlights = (arr) => {
    const cautionPool = arr
      .filter((m) => m.inter.clashes.length || m.inter.hyungs.length || m.score <= 62)
      .sort((a, b) => a.score - b.score)
    const caution = cautionPool.slice(0, 2)
    const cautionSet = new Set(caution.map((m) => m.label))

    const goodPool = arr
      .filter((m) => !cautionSet.has(m.label) && (m.score >= 74 || m.helps || m.inter.sixCombines.length || m.inter.trios.length))
      .sort((a, b) => b.score - a.score)
    const good = goodPool.slice(0, 2)

    return {
      goodLabels: good.map((m) => `${m.label}(${name(m.pillar)})`),
      cautionLabels: caution.map((m) => `${m.label}(${name(m.pillar)})`),
    }
  }

  const fh = pickHighlights(firstMonths)
  const sh = pickHighlights(secondMonths)

  const firstHalf = {
    body:
      `입춘 이후 봄·여름(2~7월)은 새로운 시도와 대외 활동이 넓어지는 구간이에요. ` +
      (fh.goodLabels.length
        ? `특히 ${fh.goodLabels.join(', ')}에는 흐름이 순조롭게 받쳐 주어 추진력이 붙고 주변의 협조를 얻기 좋습니다. `
        : `상반기에는 급하게 결론을 내기보다 기초 자료를 모으고 실력을 다지는 과정이 밑거름이 돼요. `) +
      (fh.cautionLabels.length
        ? `반면 ${fh.cautionLabels.join(', ')} 무렵에는 일정 변경이나 의견 마찰이 생기기 쉬우니 계약·약속을 한 번 더 확인하세요.`
        : `큰 충돌 없이 완만한 흐름을 탈 수 있는 상반기이므로 초기에 세운 원칙을 꾸준히 밀고 나가면 좋아요.`),
    basis: `2~7월 절기 월운(${firstMonths.map((m) => `${m.label} ${name(m.pillar)}`).join(' · ')}) 대조`,
  }

  const secondHalf = {
    body:
      `입추 이후 가을·겨울(8~이듬해 1월)은 상반기에 벌여 놓은 일을 정리하고 실속을 거두는 구간이에요. ` +
      (sh.goodLabels.length
        ? `${sh.goodLabels.join(', ')}에는 결실이 눈에 보이거나 문서·계약·평판 면에서 반가운 진전이 기대됩니다. `
        : `하반기에는 외형 확장보다 이미 손에 쥔 자원과 관계를 단단히 지키는 편이 유리해요. `) +
      (sh.cautionLabels.length
        ? `다만 ${sh.cautionLabels.join(', ')}에는 변동수나 피로 누적이 겹칠 수 있으니 무리한 투자나 감정적 결단은 피하고 체력을 아끼세요.`
        : `흐름이 차분하게 정리되는 하반기이므로 연말까지 안정적으로 마무리를 지을 수 있어요.`),
    basis: `8~이듬해 1월 절기 월운(${secondMonths.map((m) => `${m.label} ${name(m.pillar)}`).join(' · ')}) 대조`,
  }

  // 영역별 기회월 / 주의월 자동 추출
  const topGoodAll = [...monthAnalyses].sort((a, b) => b.score - a.score)
  const topCautionAll = [...monthAnalyses].sort((a, b) => a.score - b.score)
  const pickDomainMonths = (goodPred, cautionPred) => {
    const g = topGoodAll.filter(goodPred).slice(0, 2)
    const gSet = new Set(g.map((m) => m.label))
    const c = topCautionAll.filter((m) => !gSet.has(m.label) && cautionPred(m)).slice(0, 2)
    return {
      good: g.map((m) => m.shortLabel),
      caution: c.map((m) => m.shortLabel),
    }
  }

  const workMonths = pickDomainMonths(
    (m) => ['정관', '편관', '식신', '정인'].includes(m.inter.stemGod) || m.score >= 78,
    (m) => m.inter.clashes.some((x) => x.target === '월주') || m.inter.hyungs.length > 0 || m.score <= 62,
  )
  const moneyMonths = pickDomainMonths(
    (m) => ['정재', '편재', '식신'].includes(m.inter.branchGod) || m.helps,
    (m) => ['겁재', '비견'].includes(m.inter.stemGod) || m.inter.clashes.length > 0,
  )
  const loveMonths = pickDomainMonths(
    (m) => m.inter.sixCombines.length > 0 || m.inter.stemCombines.length > 0,
    (m) => m.inter.clashes.some((x) => x.target === '일주') || m.inter.clashes.length > 0,
  )
  const healthMonths = pickDomainMonths(
    (m) => m.helps && !m.inter.clashes.length,
    (m) => m.inter.clashes.length > 0 || m.inter.hyungs.length > 0 || ['병', '사', '절'].includes(m.inter.stage),
  )
  const moveMonths = pickDomainMonths(
    (m) => [2, 5, 8, 11].includes(m.pillar.b) || m.inter.trios.length > 0,
    (m) => m.inter.isVoid || m.inter.clashes.length >= 2,
  )
  const goalMonths = pickDomainMonths(
    (m) => ['건록', '제왕', '관대', '장생'].includes(m.inter.stage) || m.score >= 80,
    (m) => m.inter.isVoid || m.score <= 60,
  )

  const monthClashCount = yInter.clashes.filter((x) => x.target === '월주').length
  const dayClashCount = yInter.clashes.filter((x) => x.target === '일주').length
  const zodiac = zodiacAffinity(natal)
  const wealthStyle = ELEMENT_WEALTH_STYLE[nInfo.meEl]
  const healthTargetEl = nInfo.missing[0] ?? nInfo.unhelpfulExcess[0] ?? nInfo.meEl

  const domains = [
    {
      key: 'work',
      title: '직장 · 커리어운',
      icon: 'work',
      tags: [
        workMonths.good.length ? { kind: 'good', text: `기회월 ${workMonths.good.join('·')}` } : null,
        workMonths.caution.length ? { kind: 'caution', text: `조율월 ${workMonths.caution.join('·')}` } : null,
      ].filter(Boolean),
      body:
        GOD_WORK[yInter.stemGod] +
        ' ' +
        (monthClashCount
          ? '특히 사회생활 자리에 변화의 바람이 들어와 부서 이동, 업무 개편, 이직 고민이 따르기 쉬워요. 변화를 피하기보다 더 나은 역할로 옮겨 가는 기회로 삼아 보세요.'
          : yInter.sixCombines.some((x) => x.target === '월주')
            ? '사회생활 자리가 주변과 잘 맞물려 상사·동료·거래처와의 협업 성과가 인정받기 좋습니다.'
            : `${yInter.branchGod} 기운이 바닥을 받쳐 주므로 맡은 자리에서 꾸준한 전문성을 쌓으면 평판이 자연스럽게 올라가요.`),
      basis: `세운 천간 ${yInter.stemGod} + 지지 ${yInter.branchGod} + 월주 ${name(natal.month)} 작용`,
    },
    {
      key: 'money',
      title: '재물 · 머니운',
      icon: 'money',
      tags: [
        moneyMonths.good.length ? { kind: 'good', text: `수익월 ${moneyMonths.good.join('·')}` } : null,
        moneyMonths.caution.length ? { kind: 'caution', text: `지출주의 ${moneyMonths.caution.join('·')}` } : null,
      ].filter(Boolean),
      body:
        GOD_MONEY[yInter.branchGod] +
        ` 타고난 기질상 ${wealthStyle.fields}에서 강점이 드러나며, ${josa(wealthStyle.leak, '을', '를')} 특히 경계하면 돈이 잘 모입니다. ` +
        (yInter.revealedFromBranch.length
          ? `올해 숨어 있던 ${yInter.revealedFromBranch.map((x) => x.god).join('·')} 기운이 밖으로 드러나 구상만 하던 수익 계획이 실제 현금 흐름으로 이어질 가능성이 높아요.`
          : `당장 판을 크게 벌이기보다 고정 지출을 줄이고 검증된 수익원을 다지는 전략이 자산을 지켜 줍니다.`),
      basis: `세운 지지 ${yInter.branchGod} · 숨은 기운(${yInter.hidden.map((h) => h.name + ' ' + h.god).join(', ')})`,
    },
    {
      key: 'love',
      title: '연애 · 인간관계운',
      icon: 'love',
      tags: [
        loveMonths.good.length ? { kind: 'good', text: `인연월 ${loveMonths.good.join('·')}` } : null,
        { kind: 'good', text: `케미 좋은 띠 ${zodiac.best.join('·')}` },
        { kind: 'caution', text: `신중할 띠 ${zodiac.caution.join('·')}` },
      ].filter(Boolean),
      body:
        (yInter.stemCombines.length || yInter.sixCombines.length
          ? `올해는 주변과 자연스럽게 이어지는 합 기운이 형성되어 새로운 사람을 만나거나 기존 관계가 한층 가까워지는 계기가 많아요. `
          : `관계에서 급격한 변동보다는 서로의 거리를 존중하며 편안한 신뢰를 쌓아 가는 흐름이에요. `) +
        (dayClashCount
          ? '다만 가까운 인연 자리에 부딪힘이 있어 사소한 오해가 커질 수 있으니, 바쁠수록 상대의 입장을 먼저 묻고 대화를 미루지 마세요.'
          : '가까운 사이일수록 고마움과 기대를 분명한 말로 표현할 때 관계가 오래 단단해집니다.'),
      basis: `일지 ${branches[natal.day.b]} 기준 합·충 · 띠 궁합 및 12운성 ${yInter.stage}`,
    },
    {
      key: 'health',
      title: '건강 · 컨디션운',
      icon: 'spark',
      tags: [
        healthMonths.caution.length ? { kind: 'caution', text: `피로주의 ${healthMonths.caution.join('·')}` } : null,
      ].filter(Boolean),
      body:
        (nInfo.missing.length
          ? `타고난 사주에서 비어 있는 ${nInfo.missing.map((e) => elements[e]).join('·')} 기운과 관련해 계절이 바뀔 때 컨디션 기복이 나타나기 쉬워요. `
          : `전반적인 기초 체력은 무난하지만, 계절 변화에 따른 수면·식사 리듬 관리가 중요해요. `) +
        ELEMENT_HEALTH[healthTargetEl] +
        ' ' +
        (yInter.clashes.length || yInter.hyungs.length
          ? '변동이 큰 달에는 무리한 야근이나 과격한 운동을 피하고 정기 검진으로 미리 살피는 편이 안전해요. (건강 안내는 생활 참고용이며 실제 증상이 있으면 전문 진료를 받으세요.)'
          : '규칙적인 수면과 가벼운 유산소 운동을 꾸준히 이어 가면 큰 무리 없이 한 해를 보낼 수 있습니다.'),
      basis: `오행 균형(${nInfo.missing.length ? nInfo.missing.map((e) => elements[e]).join('·') + ' 부족' : '고른 분포'}${nInfo.unhelpfulExcess.length ? ', ' + nInfo.unhelpfulExcess.map((e) => elements[e]).join('·') + ' 강함' : ''}) 및 계절(${nInfo.climate})`,
    },
    {
      key: 'move',
      title: '이동 · 이사 · 여행운',
      icon: 'stars',
      tags: [
        moveMonths.good.length ? { kind: 'good', text: `이동 길월 ${moveMonths.good.join('·')}` } : null,
        { kind: 'neutral', text: `도움 방위 ${DIRECTION_BY_EL[nInfo.favorable[0]]}` },
      ].filter(Boolean),
      body:
        (yInter.clashes.length || yInter.hyungs.length || [2, 5, 8, 11].includes(yearPillar.b)
          ? `올해는 움직임과 변화의 기운이 살아나 이사, 출장, 여행, 직무 전환, 새로운 학습 환경 등 자리를 옮길 일이 늘어나기 쉬워요. `
          : `주거나 직장을 급하게 옮기기보다 현재의 터전에서 기반을 다지고 효율을 높이는 쪽이 더 안정적인 해예요. `) +
        (yInter.clashes.some((x) => x.target === '일주' || x.target === '연주')
          ? '이사나 큰 계약을 진행한다면 서류 조건과 일정을 평소보다 꼼꼼히 확인하고, 리듬이 높은 달에 실행하면 훨씬 순조롭습니다.'
          : '변화가 필요할 때는 한 번에 모든 것을 바꾸기보다 작은 사전 답사와 준비를 거쳐 단계적으로 움직여 보세요.'),
      basis: `세운 지지 ${branches[yearPillar.b]}의 역마·충(${yInter.clashes.length}건)·형(${yInter.hyungs.length}건) · 보완 방위(${DIRECTION_BY_EL[nInfo.favorable[0]]})`,
    },
    {
      key: 'goal',
      title: '목표 · 성취운',
      icon: 'book',
      tags: [
        goalMonths.good.length ? { kind: 'good', text: `결실월 ${goalMonths.good.join('·')}` } : null,
      ].filter(Boolean),
      body:
        `${STAGE_TONE[yInter.stage]} ` +
        (yHelps
          ? `특히 내 사주에 꼭 필요한 ${yMatched.map((e) => elements[e]).join('·')} 기운이 뒷받침되므로, 오랫동안 준비해 온 프로젝트나 시험, 자격 취득에서 만족스러운 결실을 맺기 좋습니다.`
          : `단기 성과에 일희일비하기보다 부족한 부분을 채워 가며 중장기 목표의 완성도를 높이는 데 집중하면 하반기로 갈수록 성과가 선명해져요.`),
      basis: `12운성 ${yInter.stage} · 보완 오행(${needLabel}) 부합 여부`,
    },
  ]

  const months = monthAnalyses.map((m) => {
    const pName = name(m.pillar)
    const pHan = han(m.pillar)
    const relText = m.rels.length ? m.rels.join(', ') : '큰 충돌 없이 안정적'
    const matchedLabel = m.matched.map((e) => elements[e]).join('·')

    const firstSentence = m.helps
      ? MONTH_OPENERS_HELP[m.idx % MONTH_OPENERS_HELP.length](matchedLabel, m.inter.stemGod, m.inter.branchGod)
      : MONTH_OPENERS_STEADY[m.idx % MONTH_OPENERS_STEADY.length](m.inter.stemGod, m.inter.branchGod, m.inter.stage)

    let secondSentence
    if (m.inter.clashes.length) {
      const cText = m.inter.clashes.map((x) => `${x.easy} 자리의 ${x.name}`).join(', ')
      secondSentence = MONTH_CLASH_LINES[m.idx % MONTH_CLASH_LINES.length](cText)
    } else if (m.inter.sixCombines.length || m.inter.stemCombines.length) {
      const combText = [...m.inter.stemCombines, ...m.inter.sixCombines].map((x) => x.name).join(', ')
      secondSentence = MONTH_COMBINE_LINES[m.idx % MONTH_COMBINE_LINES.length](combText)
    } else if (m.inter.hyungs.length) {
      const hText = m.inter.hyungs.map((x) => x.name).join(', ')
      secondSentence = MONTH_HYUNG_LINES[m.idx % MONTH_HYUNG_LINES.length](hText)
    } else {
      secondSentence = `${ELEMENT_DOMAIN[m.inter.transitEl[0]]} 일상 루틴을 차분히 이어 가기에 무리가 없어요.`
    }

    const level = m.score >= 78 ? '상승' : m.score <= 62 ? '주의' : '안정'

    return {
      month: m.month,
      label: m.label,
      shortLabel: m.shortLabel,
      termRange: m.termRange,
      pillarName: pName,
      pillarHan: pHan,
      stemGod: m.inter.stemGod,
      branchGod: m.inter.branchGod,
      stage: m.inter.stage,
      score: m.score,
      level,
      relTag: m.rels.length ? m.rels[0] : '평온',
      body: firstSentence + ' ' + secondSentence,
      basis: `${pName}(${pHan}) · 천간 ${m.inter.stemGod} · 지지 ${m.inter.branchGod}(${m.inter.stage}) · ${relText}`,
    }
  })

  return {
    year,
    yearName: yName,
    nInfo,
    diagnosis,
    overview,
    firstHalf,
    secondHalf,
    domains,
    months,
  }
}
