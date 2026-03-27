// background.js
console.log("background.js 已加载");
chrome.runtime.onInstalled.addListener(() => {
  console.log('URL Saver 扩展已安装');
});



chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("background 收到消息：", message);

  if (message.type === "setMartyFlag") {
    // 注意：chrome.cookies.set 确实需要完整的 url、name、value、path
    chrome.cookies.set(
      {
        url:   message.url,    // 例如 "https://prodtest.uniqlo.com"
        name:  message.name,   // "marty_flag"
        value: message.value,  // 比如 "1" 或其他字符串
        path:  message.path,   // "/jp"
        secure: message.secure,  // true/false
        // sameSite: message.sameSite || "None", // 默认为 "Lax"
      },
      (cookie) => {
        if (chrome.runtime.lastError) {
          console.error("设置 Cookie 失败：", chrome.runtime.lastError);
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
          console.log("设置 Cookie 成功：", cookie);
          sendResponse({ success: true, cookie });
        }
      }
    );
    // 一定要 return true，告诉 Chrome 我们会在异步回调里执行 sendResponse
    return true;
  }
  // 如果有别的 message.type，还可以继续写 else if
});

