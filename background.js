// 확장 프로그램 아이콘 클릭 시 사이드 패널 열기
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// 설치 시 안내 메시지
chrome.runtime.onInstalled.addListener(() => {
  console.log('QuickFile 확장 프로그램이 설치되었습니다.');
});
