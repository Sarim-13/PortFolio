const injectedPosts = new WeakMap();

function injectUI() {
  const posts = document.querySelectorAll(".feed-shared-update-v2");

  posts.forEach(post => {
    if (!injectedPosts.has(post)) {
      const div = document.createElement("div");
      div.className = "auto-comment-generator";
      div.innerHTML = `
        <h3>Generate Comment</h3>
        <label>Tone:
          <select class="comment-tone">
            <option>Professional</option>
            <option>Supportive</option>
            <option>Friendly</option>
            <option>Impulsive</option>
            <option>Casual</option>
          </select>
        </label>
        <br>
        <label>Model:
          <select class="comment-model">
            <option>Gemini 4</option>
            <option>Gemini 4.1</option>
          </select>
        </label>
        <br>
        <textarea class="generated-comment" rows="3" placeholder="Generated comment will appear here..." readonly></textarea>
        <br>
        <button class="generate-comment-btn">Generate</button>
        <button class="post-comment-btn">Post Comment</button>
      `;
      post.appendChild(div);
      injectedPosts.set(post, true);

      const generateBtn = div.querySelector(".generate-comment-btn");
      const postBtn = div.querySelector(".post-comment-btn");
      const commentBox = div.querySelector(".generated-comment");

      // Generate comment via n8n webhook
      generateBtn.addEventListener("click", async () => {
        const tone = div.querySelector(".comment-tone").value;
        const model = div.querySelector(".comment-model").value;
        const captionEl = post.querySelector(".feed-shared-update-v2__description");
        const caption = captionEl ? captionEl.innerText : "";

        commentBox.value = "Generating...";

        try {
          const response = await fetch("https://sarimsamad99.app.n8n.cloud/webhook-test/linkedin-comment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              body: { caption, tone, hint: "" },
              user_info: { id: "LINKEDIN_USER_ID" }
            })
          });

          const data = await response.json();
          commentBox.value = data.comment || "No comment received";

        } catch (err) {
          commentBox.value = "Error generating comment";
          console.error("n8n request failed:", err);
        }
      });

      // Post comment (simplified, may fail on lazy-loaded posts)
      postBtn.addEventListener("click", () => {
        const generatedComment = commentBox.value.trim();
        if (!generatedComment) return alert("Generate a comment first!");

        const nativeInput = post.querySelector("div[contenteditable='true']");
        const postButton = post.querySelector("button[aria-label='Post comment']");

        if (nativeInput && postButton) {
          nativeInput.focus();
          nativeInput.innerText = generatedComment;
          nativeInput.dispatchEvent(new InputEvent("input", { bubbles: true }));
          postButton.click();
        } else {
          alert("Cannot find LinkedIn comment box! Open the comment manually first.");
        }
      });
    }
  });
}

// Observe for dynamically loaded posts
const observer = new MutationObserver(injectUI);
observer.observe(document.body, { childList: true, subtree: true });

// Initial injection
injectUI();
