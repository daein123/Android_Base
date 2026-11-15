# AddSelf 화면 카테고리 탭 아래쪽이 잘리는 문제 (전체 탭일 때만)

- 날짜: 2026-11-15
- 위치: `component/setworkout/addself.js`
- 환경: Expo SDK 57 / React Native 0.86 / react-native-web (웹에서 확인)

## 1. 증상

운동 선택 화면(AddSelf) 상단의 카테고리 탭(북마크·전체·하체·가슴…)에서 알약 모양 버튼의 아래쪽이 잘려 보였다.

- 처음 화면인 **전체** 탭에서만 잘렸다.
- 하체·가슴처럼 운동이 적은 탭을 누르면 정상으로 보였다.

탭 코드 자체에는 문제가 없었다. 탭과 상관없어 보이는 **목록의 길이**에 따라 증상이 달라졌다.

## 2. 원인

### 2-1. ScrollView는 기본으로 줄어들 수 있다

`react-native-web`의 ScrollView는 가로·세로 모두 기본 스타일에 다음이 들어 있다.
(`node_modules/react-native-web/dist/exports/ScrollView/index.js`의 `commonStyle`)

```js
flexGrow: 1,
flexShrink: 1,   // 공간이 모자라면 줄어들어도 됨
```

탭 ScrollView 스타일에는 `flexGrow: 0`만 있었다.
"늘어나지 마"는 막았지만 "줄어들지 마"는 막지 않은 상태였다.

```js
tabScroll: {
    height: 30,
    flexGrow: 0,     // 늘어나는 것만 막음
},
```

### 2-2. 목록이 길면 화면이 모자라고, 모자란 만큼 나눠서 줄어든다

AddSelf는 세로(column) 레이아웃이다. 각 요소의 기본 크기를 더하면 이렇다.

```
줄어들지 않는 영역 (일반 View, flexShrink: 0)
  검색바 · 정렬 · 하단 버튼 · 여백           ≈ 330px

줄어들 수 있는 영역 (ScrollView, flexShrink: 1)
  탭 ScrollView                              30px
  목록 ScrollView    운동 수 × 약 71px     (기본 크기 = 내용 높이)
```

- **하체 탭 (4개, 약 284px):** 화면 안에 다 들어간다. 아무것도 줄어들지 않는다. → 정상
- **전체 탭 (12개, 약 852px):** 화면보다 크다. 넘친 양을 줄어들 수 있는 요소들이 **`flexShrink × 기본 크기` 비율로** 나눠서 줄인다.

예를 들어 넘친 양이 400px이면 다음과 같이 줄어든다.

```
목록:  400 × 852 / (852 + 30) ≈ 386px 줄어듦
탭  :  400 ×  30 / (852 + 30) ≈  14px 줄어듦  → 탭 높이 30 → 약 16px
```

탭 알약의 높이는 28px이다. 그런데 가로 ScrollView는 `overflowY: 'hidden'`이라 16px 밖으로 나간 부분이 잘린다.

**결론:** "전체 탭일 때만" 잘린 게 아니라, "목록이 화면보다 길 때만" 잘린 것이다.
다른 탭도 운동이 많아지면 똑같이 잘린다.

## 3. 해결

탭 ScrollView에 `flexShrink: 0`을 추가해서 줄어들지 않게 막았다.

```js
tabScroll: {
    height: 30,
    flexGrow: 0,
    flexShrink: 0,   // 추가: 탭은 항상 고정 크기
},
```

### 다른 방법: 목록이 남은 공간만 차지하게 하기

```js
<ScrollView style={{ flex: 1 }} contentContainerStyle={styles.exerciseContainer}>
```

목록 바깥 틀에 `flex: 1`을 주면 목록의 기본 크기가 내용 높이(852px)가 아니라 0이 된다. 그 상태에서 남은 공간까지 늘어나므로 애초에 넘치는 일이 생기지 않는다.

`flex: 1`은 **바깥 틀(`style`)**에는 넣어도 되고, **내용물(`contentContainerStyle`)**에는 넣으면 안 된다.
([세로 스크롤 문제](./addself-scrollview-vertical-scroll.md) 참고)

---

## 4. 개념 정리

### 4-1. `flexGrow`와 `flexShrink`는 따로 정한다

| 값 | 뜻 |
|---|---|
| `flexGrow: 0` | 공간이 남아도 **늘어나지 않음** |
| `flexShrink: 0` | 공간이 모자라도 **줄어들지 않음** |
| 둘 다 0 | 정해진 크기(`height`)를 그대로 유지 |

`flexGrow: 0`만 주면 "늘어나지 않는" 것만 보장된다. 고정 크기가 필요하면 둘 다 0으로 줘야 한다.

### 4-2. `flexShrink` 비율 분배

공간이 모자라면 줄어들 수 있는 요소들이 **`flexShrink × 기본 크기`** 비율로 나눠서 줄어든다.

- 기본 크기가 큰 요소일수록 많이 줄어든다.
- 기본 크기가 작은 요소도 0이 아니면 조금은 줄어든다. → 이번처럼 작은 탭이 살짝 잘리는 원인
- 줄어든 요소 안의 내용은 `overflow: 'hidden'`이면 잘리고, 아니면 밖으로 삐져나온다.

### 4-3. 일반 View와 ScrollView의 기본값 차이 (웹 기준)

| | 일반 View | ScrollView |
|---|---|---|
| `flexGrow` | 0 | **1** |
| `flexShrink` | 0 | **1** |

그래서 같은 레이아웃 안에서도 ScrollView만 늘어나거나 줄어든다.
ScrollView를 고정 크기로 쓸 때는 두 값을 직접 정해야 한다.

---

## 5. 이런 증상이 보이면 의심할 것

- **특정 데이터 양일 때만** 레이아웃이 깨진다. → 넘친 공간을 `flexShrink`로 나누고 있는지 확인
- 고정 높이로 정한 요소가 **정해진 값보다 작게** 측정된다. → `flexShrink: 0`이 빠졌는지 확인

### 확인 방법 (웹)

F12 → 요소 선택으로 탭 ScrollView(`div`)의 높이를 본다.
전체 탭일 때 30보다 작고 하체 탭일 때 30이면 이 원인이다.

## 6. 참고

- 이 문서의 수치(71px, 330px 등)는 스타일 값으로 계산한 대략적인 값이다. 실제 값은 화면 크기에 따라 다르다.
- 안드로이드에서도 ScrollView 기본값이 `flexGrow: 1`, `flexShrink: 1`이다. 화면이 작은 기기에서는 같은 증상이 생길 수 있다.
