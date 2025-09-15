chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "generateComment") {
    const tone = "Professional"; // default ya dropdown value
    const model = "gemini-4";    // default ya dropdown value

    fetch("https://your-n8n-webhook-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone, model })
    })
    .then(res => res.json())
    .then(data => {
      // 👇 yaha dikkat hai
      sendResponse({ comment: data.comment });
    })
    .catch(err => {
      console.error(err);
      sendResponse({ comment: "❌ Error fetching comment" });
    });

    return true; // async response ke liye
  }
});
