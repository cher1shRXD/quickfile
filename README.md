# QuickFile - 이미지 빠른 업로드 Chrome 확장 프로그램

이미지를 빠르게 업로드하고 공개 URL을 받아오는 Chrome/Brave 브라우저 확장 프로그램입니다.

## 주요 기능

- � **사이드 패널로 항상 열어두기** - 웹 페이지를 사용하면서도 확장 프로그램 유지
- �🖱️ 드래그 앤 드롭으로 이미지 업로드
- 📋 클립보드에서 이미지 붙여넣기 (Ctrl+V / Cmd+V)
- 🔗 업로드된 이미지 URL 자동 복사
- ⚙️ 커스텀 서버 URL 설정
- 💾 서버 URL 자동 저장

## 설치 방법

### 1. 설정 파일 생성

```bash
# config.example.js를 config.js로 복사
cp config.example.js config.js
```

그리고 [config.js](config.js) 파일을 열어 실제 서버 URL을 입력하세요:
### 3. Chrome/Brave에 확장 프로그램 로드
const CONFIG = {
  SERVER_URL: 'https://your-actual-server.com'
};
```

**주의**: `config.js`는 `.gitignore`에 포함되어 있어 Git에 커밋되지 않습니다.

### 2. 아이콘 생성

먼저 확장 프로그램 아이콘을 생성해야 합니다:

1. `icons/generate.html` 파일을 브라우저로 엽니다
2. 자동으로 `icon16.png`, `icon48.png`, `icon128.png` 파일이 다운로드됩니다
3. 다운로드된 파일들을 `icons/` 폴더로 이동합니다

### 2. Chrome/Brave에 확장 프로그램 로드

1. Chrome 또는 Brave 브라우저를 엽니다
2. 주소창에 다음을 입력합니다:
   - Chrome: `chrome://extensions/`
   - Brave: `brave://extensions/`
3. 우측 상단의 "개발자 모드"를 활성화합니다
4. "압축해제된 확장 프로그램을 로드합니다" 버튼을 클릭합니다
5. 이 프로젝트 폴더를 선택합니다

## 사용 방법

### 사이드 패널 열기

1. 브라우저 툴바의 QuickFile 아이콘을 클릭합니다
2. 브라우저 오른쪽에 사이드 패널이 열립니다
3. 이 패널은 다른 탭을 사용하거나 웹 페이지를 클릭해도 닫히지 않습니다
4. 닫으려면 패널 상단의 X 버튼을 클릭하세요

### 이미지 업로드

다음 방법 중 하나로 이미지를 업로드할 수 있습니다:

- **드래그 앤 드롭**: 이미지 파일을 업로드 영역으로 드래그합니다
- **클릭**: 업로드 영역을 클릭하여 파일 선택 창을 엽니다
- **붙여넣기**: 확장 프로그램 창에서 `Ctrl+V` (또는 `Cmd+V`)로 클립보드의 이미지를 붙여넣습니다

### 3. URL 받기

- 업로드가 완료되면 자동으로 URL이 클립보드에 복사됩니다
- "복사" 버튼을 클릭하여 다시 복사할 수 있습니다

## 서버 요구사항

이 확장파일 관리

- **파일 목록 탭**에서 업로드된 모든 파일을 확인할 수 있습니다
- 각 파일마다 **URL 복사**, **새 탭에서 열기**, **삭제** 기능 제공
- 새로고침 버튼으로 최신 목록 확인

### 관리과 같은 API 엔드포인트를 기대합니다:

### 요청

```
POST /your-upload-endpoint
Content-Type: multipart/form-data

Body: { file: [이미지 파일] }
```

### 응답

JSON 형식으로 이미지 URL을 반환해야 합니다. 다음 필드 중 하나를 포함해야 합니다:

```json
{
  "url": "https://example.com/images/abc123.png"
}
```

또는

```json
{
  "link": "https://example.com/images/abc123.png"
}
```

또는

```json
{
  "file": "https://example.com/images/abc123.png"
}
```

또는

```json
{
  "data": {
    "url": "https://example.com/images/abc123.png"
  }
}
```

### 서버 응답 커스터마이징

서버의 응답 형식이 다른 경우 `popup.js` 파일의 다음 부분을 수정하세요:
[popup.js](popup.js) 파일의 다음 부분을 수정하세요:

```javascript
// 약 130번째 줄 근처
const imageUrl = data.url || data.link || data.file || data.path || data.data?.url;
```

예를 들어, 서버가 `{ image_url: "..." }` 형식으로 응답한다면:

```javascript
const imageUrl = data.image_url;
```

### QuickFile 서버 사양

이 확장 프로그램은 다음 API를 사용합니다:
- `POST /files/upload` - 파일 업로드
- `GET /files` - 파일 목록 조회  
- `DELETE /files/{filename}` - 파일 삭제

서버는 위 엔드포인트를 구현해야 합니다.
## 개발

### 파일 구조

```
quickfile/
├── manifest.json       # 확장 프로그램 설정
├── background.js       # 백그라운드 서비스 워커
├── popup.html         # 사이드 패널 UI
├── config.js          # 서버 설정 (Git에 업로드 안됨)
├── config.example.js  # 설정 파일 예시
├── popup.html         # 사이드 패널 UI
├── popup.css          # 스타일시트
├── popup.js           # 메인 로직
├── icons/            # 아이콘 파일
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   ├── icon.svg
│   └── generate.html
├── .gitignore        # Git 제외 파일 목록
```

### 코드 수정 후

1. 코드를 수정한 후 `chrome://extensions/` 페이지에서 "새로고침" 버튼을 클릭합니다
2. 확장 프로그램을 다시 테스트합니다

## 문서버 URL 변경이 필

1. [config.js](config.js)의 서버 URL이 올바른지 확인하세요요한 경우

[config.js](config.js) 파일을 수정하고 확장 프로그램을 새로고침하세요.

### 업로드가 실패하는 경우

1. 서버 URL이 올바른지 확인하세요
2. 서버가 CORS를 허용하는지 확인하세요
3. 브라우저 콘솔(F12)에서 오류 메시지를 확인하세요
4. 네트워크 탭에서 실제 요청/응답을 확인하세요

### 아이콘이 표시되지 않는 경우

1. `icons/generate.html`로 아이콘 파일을 생성했는지 확인하세요
2. PNG 파일들이 `icons/` 폴더에 있는지 확인하세요

## 라이선스

MIT License
