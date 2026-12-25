# 정보과학 파이썬 교실

[![첫 화면. 실행되는 줄에 빨간 동그라미가 쳐지고 변수의 값이 옆에 보인다](docs/site/preview.png)](https://nabilera1.github.io/informatics-python-class/)

**학습 사이트: https://nabilera1.github.io/informatics-python-class/**

고등학교 정보과학 수업의 파이썬 자료입니다. 기초 문법을 마친 학생이 함수, 자료구조, 예외, 파일, 클래스를 거쳐 텍스트 게임을 설계하는 데까지 갑니다. 설치 없이 브라우저에서 실행하고 스스로 점검합니다.

| 내용 | 설명 |
| --- | --- |
| 한 줄씩 따라가기 | 실행되는 줄과 변수의 값을 함께 보는 첫 화면 |
| 수업 10편, 연습 20문제 | 그림, 실행되는 예제, 자주 하는 실수, 자동 점검 |
| 퀴즈와 활동 15개 | 수업 시간에 함께 쓴 화면 |

## 폴더

| 폴더 | 내용 |
| --- | --- |
| `lessons/` | 수업 글, 예제, 연습 문제의 원고 |
| `docs/` | 배포되는 학습 사이트 |
| `tools/` | 원고를 실행해 검증하고 사이트를 만드는 도구 |
| `2025 정보과학/`, `GUI 프로그램 학습/`, `중학생 방과후교육 파이썬 특강/` | 수업에서 쓴 원본 코드와 자료 |
| `출처.md` | 다른 곳에서 가져온 자료의 출처와 이용 조건 |

## 원고를 고칠 때

```bash
python tools/build.py
python tools/pages.py
```

`build.py`는 예제의 결과를 다시 계산하고, 연습 문제의 풀이가 점검을 통과하는지 확인합니다. 퀴즈와 활동의 원본은 `2025 정보과학` 폴더에 있으므로 거기에서 고친 다음 `pages.py`를 실행하세요.

## 저자 연락처

김동균(nabilera1@naver.com)  
웹사이트 : [teacher.wikidocs.net](https://teacher.wikidocs.net/)  
블로그 : [blog.naver.com/nabilera1](https://blog.naver.com/nabilera1)
