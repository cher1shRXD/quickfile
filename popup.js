// 인증 관련
const AUTH_KEY = 'quickfile_authenticated';

// 인증 상태 확인
async function checkAuthentication() {
  const result = await chrome.storage.local.get(AUTH_KEY);
  return result[AUTH_KEY] === true;
}

// 인증 처리
async function authenticate(secretKey) {
  if (secretKey === CONFIG.SECRET_KEY) {
    await chrome.storage.local.set({ [AUTH_KEY]: true });
    return true;
  }
  return false;
}

// 인증 화면 표시/숨김
function showAuthScreen(show) {
  document.getElementById('authScreen').classList.toggle('hidden', !show);
  document.getElementById('mainContainer').classList.toggle('hidden', show);
}

// 인증 에러 표시
function showAuthError(message) {
  const errorEl = document.getElementById('authError');
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
  
  setTimeout(() => {
    errorEl.classList.add('hidden');
  }, 3000);
}

// 서버 URL 가져오기
function getServerUrl() {
  return CONFIG.SERVER_URL;
}

// 상태 메시지 표시
function showStatus(message, type = 'info') {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

// 로딩 표시
function showLoading(show) {
  document.getElementById('loading').classList.toggle('hidden', !show);
}

// 파일 목록 로딩 표시
function showFilesLoading(show) {
  document.getElementById('filesLoading').classList.toggle('hidden', !show);
}

// 결과 표시
function showResult(url) {
  const resultEl = document.getElementById('result');
  const urlInput = document.getElementById('urlInput');
  
  urlInput.value = url;
  resultEl.classList.remove('hidden');
  
  // 자동으로 클립보드에 복사
  copyToClipboard(url);
}

// 클립보드 복사
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showStatus('URL이 클립보드에 복사되었습니다!', 'success');
  } catch (err) {
    console.error('클립보드 복사 실패:', err);
  }
}

// 파일 크기 포맷
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// 날짜 포맷
function formatDate(timestamp) {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) return '방금 전';
  if (diff < 3600000) return Math.floor(diff / 60000) + '분 전';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '시간 전';
  if (diff < 604800000) return Math.floor(diff / 86400000) + '일 전';
  
  return date.toLocaleDateString('ko-KR');
}

// 이미지 업로드
async function uploadImage(file) {
  const serverUrl = getServerUrl();
  
  // 파일 유효성 검사
  if (!file.type.startsWith('image/')) {
    showStatus('이미지 파일만 업로드 가능합니다.', 'error');
    return;
  }
  
  showLoading(true);
  showStatus('업로드 중...', 'info');
  document.getElementById('result').classList.add('hidden');
  
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const uploadUrl = `${serverUrl}/files/upload`;
    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`서버 오류: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // 서버 응답에서 URL 추출
    const imageUrl = data.url || data.link || data.file || data.path || data.data?.url;
    
    if (!imageUrl) {
      console.error('서버 응답:', data);
      throw new Error('서버 응답에서 URL을 찾을 수 없습니다.');
    }
    
    showLoading(false);
    showResult(imageUrl);
    showStatus('업로드 완료!', 'success');
    
    // 파일 목록 새로고침
    if (document.querySelector('.tab-btn[data-tab="files"]').classList.contains('active')) {
      loadFiles();
    }
    
  } catch (error) {
    showLoading(false);
    showStatus(`업로드 실패: ${error.message}`, 'error');
    console.error('업로드 오류:', error);
  }
}

// 파일 목록 불러오기
async function loadFiles() {
  const serverUrl = getServerUrl();
  
  showFilesLoading(true);
  document.getElementById('filesEmpty').classList.add('hidden');
  
  try {
    const response = await fetch(`${serverUrl}/files`);
    
    if (!response.ok) {
      throw new Error(`서버 오류: ${response.status}`);
    }
    
    const data = await response.json();
    const files = data.files || [];
    
    showFilesLoading(false);
    
    if (files.length === 0) {
      document.getElementById('filesEmpty').classList.remove('hidden');
      document.getElementById('filesList').innerHTML = '';
      document.getElementById('fileCount').textContent = '0개 파일';
      return;
    }
    
    document.getElementById('fileCount').textContent = `${data.count || files.length}개 파일`;
    renderFiles(files);
    
  } catch (error) {
    showFilesLoading(false);
    document.getElementById('fileCount').textContent = '로드 실패';
    console.error('파일 목록 로드 오류:', error);
    alert(`파일 목록을 불러오는데 실패했습니다: ${error.message}`);
  }
}

// 파일 목록 렌더링
function renderFiles(files) {
  const filesList = document.getElementById('filesList');
  filesList.innerHTML = '';
  
  files.forEach(file => {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    
    const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(file.filename);
    
    fileItem.innerHTML = `
      ${isImage ? `<img src="${file.url}" alt="${file.filename}" class="file-preview" />` : 
        `<div class="file-preview" style="display: flex; align-items: center; justify-content: center; background: #e0e0e0;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
            <polyline points="13 2 13 9 20 9"></polyline>
          </svg>
        </div>`
      }
      <div class="file-info">
        <div class="file-name" title="${file.filename}">${file.filename}</div>
        <div class="file-meta">${formatFileSize(file.size)} • ${formatDate(file.created_at)}</div>
      </div>
      <div class="file-actions">
        <button class="file-action-btn copy" title="URL 복사" data-url="${file.url}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
        <button class="file-action-btn open" title="새 탭에서 열기" data-url="${file.url}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </button>
        <button class="file-action-btn delete" title="삭제" data-filename="${file.filename}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;
    
    filesList.appendChild(fileItem);
  });
  
  // 이벤트 리스너 추가
  document.querySelectorAll('.file-action-btn.copy').forEach(btn => {
    btn.addEventListener('click', () => {
      copyToClipboard(btn.dataset.url);
    });
  });
  
  document.querySelectorAll('.file-action-btn.open').forEach(btn => {
    btn.addEventListener('click', () => {
      window.open(btn.dataset.url, '_blank');
    });
  });
  
  document.querySelectorAll('.file-action-btn.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteFile(btn.dataset.filename);
    });
  });
}

// 파일 삭제
async function deleteFile(filename) {
  if (!confirm(`"${filename}"을(를) 삭제하시겠습니까?`)) {
    return;
  }
  
  const serverUrl = getServerUrl();
  
  try {
    const response = await fetch(`${serverUrl}/files/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error(`삭제 실패: ${response.status}`);
    }
    
    // 목록 새로고침
    loadFiles();
    
  } catch (error) {
    console.error('파일 삭제 오류:', error);
    alert(`파일 삭제에 실패했습니다: ${error.message}`);
  }
}

// 파일 선택 처리
function handleFileSelect(file) {
  if (file) {
    uploadImage(file);
  }
}

// 탭 전환
function switchTab(tabName) {
  // 탭 버튼 활성화
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  
  // 탭 콘텐츠 활성화
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `${tabName}-tab`);
  });
  
  // 파일 목록 탭이면 목록 로드
  if (tabName === 'files') {
    loadFiles();
  }
}

// 이벤트 리스너 설정
document.addEventListener('DOMContentLoaded', async () => {
  // 인증 확인
  const isAuthenticated = await checkAuthentication();
  
  if (!isAuthenticated) {
    showAuthScreen(true);
    
    // 인증 버튼 이벤트
    const authBtn = document.getElementById('authBtn');
    const secretKeyInput = document.getElementById('secretKeyInput');
    
    const handleAuth = async () => {
      const secretKey = secretKeyInput.value.trim();
      
      if (!secretKey) {
        showAuthError('시크릿 키를 입력하세요.');
        return;
      }
      
      const success = await authenticate(secretKey);
      
      if (success) {
        showAuthScreen(false);
        initializeApp();
      } else {
        showAuthError('시크릿 키가 일치하지 않습니다.');
        secretKeyInput.value = '';
        secretKeyInput.focus();
      }
    };
    
    authBtn.addEventListener('click', handleAuth);
    secretKeyInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleAuth();
      }
    });
    
    // 포커스
    secretKeyInput.focus();
  } else {
    showAuthScreen(false);
    initializeApp();
  }
});

// 앱 초기화
function initializeApp() {
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');
  const copyBtn = document.getElementById('copyBtn');
  const refreshBtn = document.getElementById('refreshBtn');
  
  // 탭 전환
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });
  
  // 클릭으로 파일 선택
  uploadArea.addEventListener('click', () => {
    fileInput.click();
  });
  
  // 파일 입력 변경
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
    // 입력 초기화 (같은 파일을 다시 선택할 수 있도록)
    fileInput.value = '';
  });
  
  // 드래그 앤 드롭
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });
  
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });
  
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  });
  
  // 복사 버튼
  copyBtn.addEventListener('click', () => {
    const url = document.getElementById('urlInput').value;
    copyToClipboard(url);
  });
  
  // 새로고침 버튼
  refreshBtn.addEventListener('click', () => {
    loadFiles();
  });
  
  // 붙여넣기로 이미지 업로드
  document.addEventListener('paste', async (e) => {
    // 업로드 탭에서만 동작
    if (!document.getElementById('upload-tab').classList.contains('active')) {
      return;
    }
    
    const items = e.clipboardData.items;
    
    for (let item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        handleFileSelect(file);
        break;
      }
    }
  });
}
