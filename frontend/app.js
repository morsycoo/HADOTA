(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const state = {
    conversationId: null,
    conversations: [],
    busy: false,
    activeRequests: new Set(),
    sessionReady: false,
    sessionId: null,
    closing: false,
    voiceRecognition: null,
    voiceText: "",
    voiceError: "",
    language: (() => {
      try { return localStorage.getItem("hadota-language") === "en" ? "en" : "ar"; }
      catch (_) { return "ar"; }
    })()
  };

  const TEXT = {
    ar: {
      metaDescription: "حَدُّوتَة — مساعدك الذكي العام", sidebar: "القائمة الجانبية", brandLabel: "حَدُّوتَة مساعدك الذكي", brandName: "حَدُّوتَة",
      brandSubtitle: "مساعد ذكاء اصطناعي عام", newChat: "محادثة جديدة", history: "محادثاتك السابقة", conversationList: "قائمة المحادثات",
      ready: "جاهز", temporaryNoAccount: "محادثات مؤقتة — بدون حساب", endSession: "إنهاء الجلسة وحذف المحادثات",
      openMenu: "فتح قائمة المحادثات", workspace: "مساحة العمل", publicLabel: "عام", transcript: "سجل المحادثة",
      welcome: "أهلًا بك في حَدُّوتَة", welcomeTitleStart: "كل حكاية تبدأ", welcomeTitleEnd: "بسؤال وفكرة جديدة.",
      welcomeDescription: "مساحتك للتفكير والتعلّم والإبداع بمساعدة الذكاء الاصطناعي.", welcomePrompt: "اكتب فكرتك وابدأ حوارك.",
      suggestLearn: "تعلّم شيئًا جديدًا", suggestExplore: "استكشف فكرة جديدة", suggestPlan: "نظّم أفكارك وخطّط",
      promptLearn: "ساعدني أتعلم مهارة جديدة خطوة بخطوة.", promptExplore: "ساعدني في استكشاف فكرة جديدة خطوة بخطوة.",
      promptPlan: "ساعدني في تنظيم أفكاري ووضع خطة واضحة.", composer: "كتابة الرسائل", messageLabel: "نص الرسالة",
      voiceIdle: "إملاء رسالة بالصوت", voiceListening: "جارٍ الاستماع — اضغط لإيقاف التسجيل", voiceUnsupported: "التعرّف على الكلام غير مدعوم في هذا المتصفح.",
      voicePermission: "لم يُسمح باستخدام الميكروفون. تحقق من إذن المتصفح.", voiceNoSpeech: "لم ألتقط كلامًا واضحًا. حاول مرة أخرى.", voiceFailed: "تعذر تشغيل التعرّف على الكلام. حاول مرة أخرى.",
      messagePlaceholder: "اكتب رسالتك هنا...", keyboardHint: "Enter للإرسال · Shift + Enter لسطر جديد", send: "إرسال",
      privacy: "المحادثات مؤقتة. لا ترسل كلمات مرور أو مفاتيح API أو بيانات حساسة؛ تُحذف المحادثات عند انتهاء الجلسة أو إعادة تشغيل التطبيق. عند الإملاء، يتولى المتصفح التعرّف على الصوت ولا يصل إلى HADOTA إلا النص الناتج.",
      sending: "جارٍ الإرسال", you: "أنت", assistant: "حَدُّوتَة", pending: "جارٍ تجهيز الرد...", copy: "نسخ النص",
      copied: "تم نسخ النص.", copyFail: "تعذر النسخ. يمكنك تحديد النص ونسخه يدويًا.", continueAnswer: "كمّل الإجابة",
      operationFailed: "تعذر إكمال العملية.", continuing: "جارٍ الاستكمال...", continueFailed: "تعذر استكمال الإجابة.",
      genericFailure: "حدث خطأ. حاول إرسال رسالتك مرة أخرى.", requestFailed: "لم يمكن إكمال الطلب. تحقق من الاتصال وحاول مرة أخرى.",
      retry: "إعادة المحاولة", sendFailed: "تعذر إرسال الرسالة.", rateLimit: "تجاوزت حدّ الطلبات. انتظر قليلًا ثم حاول مجددًا.",
      unavailable: "الخدمة غير متاحة حاليًا. حاول مرة أخرى لاحقًا.", noAccess: "تعذر الوصول للمحتوى. حاول بدء محادثة جديدة.",
      disconnected: "غير متصل", deleteFailed: "تعذر حذف المحادثة.", confirmEnd: "هل تريد إنهاء الجلسة وحذف المحادثات المؤقتة؟",
      ended: "تم إنهاء الجلسة وبدء جلسة جديدة.", endFailed: "تعذر إنهاء الجلسة.", startupFailed: "تعذر تشغيل التطبيق. تحقق من اتصالك وحاول مجددًا."
    },
    en: {
      metaDescription: "HADOTA — your public AI assistant", sidebar: "Sidebar", brandLabel: "HADOTA AI assistant", brandName: "HADOTA",
      brandSubtitle: "PUBLIC AI ASSISTANT", newChat: "New chat", history: "Your conversations", conversationList: "Conversation list",
      ready: "Ready", temporaryNoAccount: "Temporary chats · No account", endSession: "End session and delete chats",
      openMenu: "Open conversation menu", workspace: "Workspace", publicLabel: "Public", transcript: "Conversation transcript",
      welcome: "Welcome to HADOTA", welcomeTitleStart: "Every story begins", welcomeTitleEnd: "with a question and a new idea.",
      welcomeDescription: "A space to think, learn, and create with the help of AI.", welcomePrompt: "Write an idea and start a conversation.",
      suggestLearn: "Learn something new", suggestExplore: "Explore a new idea", suggestPlan: "Organize ideas and make a plan",
      promptLearn: "Help me learn a new skill step by step.", promptExplore: "Help me explore a new idea step by step.",
      promptPlan: "Help me organize my ideas and make a clear plan.", composer: "Message composer", messageLabel: "Message text",
      voiceIdle: "Dictate a message", voiceListening: "Listening — click to stop", voiceUnsupported: "Speech recognition is not supported in this browser.",
      voicePermission: "Microphone access was denied. Check your browser permission.", voiceNoSpeech: "I didn’t hear clear speech. Please try again.", voiceFailed: "Speech recognition could not start. Please try again.",
      messagePlaceholder: "Write your message here...", keyboardHint: "Enter to send · Shift + Enter for a new line", send: "Send",
      privacy: "Chats are temporary. Do not send passwords, API keys, or sensitive information. Chats are removed when the session ends or the app restarts. For dictation, your browser handles speech recognition; HADOTA receives only the resulting text.",
      sending: "Sending", you: "You", assistant: "HADOTA", pending: "Preparing a reply...", copy: "Copy text",
      copied: "Text copied.", copyFail: "Could not copy. Select and copy the text manually.", continueAnswer: "Continue answer",
      operationFailed: "Could not complete the operation.", continuing: "Continuing...", continueFailed: "Could not continue the answer.",
      genericFailure: "Something went wrong. Please send your message again.", requestFailed: "The request could not be completed. Check your connection and try again.",
      retry: "Retry", sendFailed: "Could not send the message.", rateLimit: "Request limit reached. Wait a moment, then try again.",
      unavailable: "The service is currently unavailable. Please try again later.", noAccess: "Could not access this conversation. Try starting a new chat.",
      disconnected: "Disconnected", deleteFailed: "Could not delete the conversation.", confirmEnd: "End this session and delete its temporary chats?",
      ended: "Session ended. A new session has started.", endFailed: "Could not end the session.", startupFailed: "Could not start the app. Check your connection and try again."
    }
  };

  const t = (key) => TEXT[state.language][key] || key;
  const displayTitle = (title) =>
    !title || title === "\u0645\u062d\u0627\u062f\u062b\u0629 \u062c\u062f\u064a\u062f\u0629" ? t("newChat") : title;

  function applyLanguage() {
    const language = state.language;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("lang-en", language === "en");
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = t(element.dataset.i18n);
      const attribute = element.dataset.i18nAttr;
      if (attribute) element.setAttribute(attribute, value);
      else element.textContent = value;
    });
    document.querySelectorAll("[data-prompt-key]").forEach((button) => {
      button.dataset.prompt = t(button.dataset.promptKey);
    });
    const toggle = $("language-toggle");
    toggle.textContent = language === "ar" ? "English" : "العربية";
    toggle.setAttribute("aria-label", language === "ar" ? "Switch to English" : "التبديل إلى العربية");
    if (voiceButton) {
      voiceButton.setAttribute("aria-label", state.voiceRecognition ? t("voiceListening") : t("voiceIdle"));
      voiceButton.title = SpeechRecognitionAPI
        ? (state.voiceRecognition ? t("voiceListening") : t("voiceIdle"))
        : t("voiceUnsupported");
    }
  }

  const transcript = $("transcript");
  const messages = $("messages");
  const welcome = $("welcome");
  const input = $("message-input");
  const sendButton = $("send-button");
  const voiceButton = $("voice-button");
  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  const notice = $("notice");
  const toast = $("toast");
  let toastTimer;
  let navigationVersion = 0;

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(state.sessionId ? { "X-Hadota-Session": state.sessionId } : {}),
        "X-Hadota-Language": state.language,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {})
      }
    });

    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (path === "/api/session") {
      data.session_id = response.headers.get("X-Hadota-Session");
    }

    if (!response.ok) {
      const error = new Error(data.error || data.detail || `HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
  }

  function setConnection(connected, label) {
    $("connection-dot").classList.toggle("offline", !connected);
    $("connection-label").textContent = label;
  }

  function showNotice(message) {
    notice.textContent = message || "";
    notice.hidden = !message;
  }

  function isConversationBusy(conversationId) {
    return Boolean(
      conversationId && state.activeRequests.has(conversationId)
    );
  }

  function syncBusyUI() {
    const busy = isConversationBusy(state.conversationId);
    state.busy = busy;
    sendButton.disabled = busy || !state.conversationId;
    voiceButton.disabled = busy || !SpeechRecognitionAPI;
    input.disabled = false;
    $("send-label").textContent = busy ? t("sending") : t("send");
  }

  function setBusy(busy, conversationId = state.conversationId) {
    if (conversationId) {
      if (busy) {
        state.activeRequests.add(conversationId);
      } else {
        state.activeRequests.delete(conversationId);
      }
    }
    syncBusyUI();
  }

  function scrollToLatest() {
    const nearBottom = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight < 160;
    if (nearBottom) transcript.scrollTop = transcript.scrollHeight;
  }

  function renderMessageContent(body, content) {
    body.textContent = content;
    if (window.marked && window.DOMPurify) {
      const html = window.marked.parse(content, {
        gfm: true,
        breaks: false
      });
      body.innerHTML = window.DOMPurify.sanitize(html, {
        USE_PROFILES: { html: true }
      });
    }
  }

  function addMessage(role, content, options = {}) {
    const article = document.createElement("article");
    article.className = `message ${role}`;
    if (state.conversationId) {
      article.dataset.conversationId = state.conversationId;
    }

    const label = document.createElement("div");
    label.className = "message-role";
    label.dataset.i18n = role === "user" ? "you" : "assistant";
    label.textContent = t(label.dataset.i18n);
    article.appendChild(label);

    const body = document.createElement("div");
    body.className = "message-content";
    body.dir = "auto";
    body.textContent = content;
    if (role === "assistant" && !options.pending) {
      renderMessageContent(body, content);
    }
    article.appendChild(body);

    if (options.pending) {
      body.classList.add("pending");
      body.dataset.i18n = "pending";
      body.textContent = t("pending");
      article.dataset.pending = "true";
    }

    if (role === "assistant" && !options.pending) {
      const actions = document.createElement("div");
      actions.className = "message-actions";
      const copy = document.createElement("button");
      copy.type = "button";
      copy.dataset.i18n = "copy";
      copy.textContent = t("copy");
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(content);
          showToast(t("copied"));
        } catch (_) {
          showToast(t("copyFail"));
        }
      });
      actions.appendChild(copy);

      if (options.continuationAvailable === true) {
        const continueButton = document.createElement("button");
        continueButton.type = "button";
        continueButton.className = "continue-answer-button";
        continueButton.dataset.i18n = "continueAnswer";
        continueButton.textContent = t("continueAnswer");
        continueButton.addEventListener("click", () => {
          continueMessage(article, continueButton);
        });
        actions.appendChild(continueButton);
      }

      article.appendChild(actions);
    }

    messages.appendChild(article);
    welcome.hidden = true;
    scrollToLatest();
    return article;
  }

  function showWelcome() {
    messages.replaceChildren();
    welcome.hidden = false;
  }

  function renderConversationList() {
    const list = $("conversation-list");
    list.replaceChildren();

    for (const item of state.conversations) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "conversation-item";
      button.classList.toggle("active", item.conversation_id === state.conversationId);
      button.textContent = displayTitle(item.title);
      button.title = displayTitle(item.title);
      button.addEventListener("click", () => openConversation(item.conversation_id));
      list.appendChild(button);
    }
  }

  async function refreshConversations() {
    const data = await api("/api/conversations");
    state.conversations = data.conversations || [];
    renderConversationList();
  }

  async function ensureSession() {
    if (state.sessionReady && state.sessionId) return;
    const data = await api("/api/session", { method: "POST" });
    state.sessionId = data.session_id;
    state.sessionReady = true;
  }

  async function createConversation() {
    const navigation = ++navigationVersion;
    const data = await api("/api/conversations", {
      method: "POST",
      body: JSON.stringify({})
    });
    if (navigation !== navigationVersion) return;
    state.conversationId = data.conversation_id;
    syncBusyUI();
    $("current-title").textContent = displayTitle(data.title);
    showWelcome();
    await refreshConversations();
    closeSidebar();
    input.focus();
  }

  async function openConversation(id) {
    const navigation = ++navigationVersion;
    showNotice("");
    try {
      const data = await api(`/api/conversations/${encodeURIComponent(id)}`);
      if (navigation !== navigationVersion) return;
      state.conversationId = data.conversation_id;
      syncBusyUI();
      $("current-title").textContent = displayTitle(data.title);
      messages.replaceChildren();
      welcome.hidden = true;

      if (!data.messages || data.messages.length === 0) {
        showWelcome();
      } else {
        for (const message of data.messages) {
          addMessage(
            message.role === "user" ? "user" : "assistant",
            message.content,
            {
              continuationAvailable:
                message.role === "assistant" &&
                data.continuation_available === true &&
                message === data.messages[data.messages.length - 1]
            }
          );
        }
      }
      renderConversationList();
      closeSidebar();
      transcript.scrollTop = transcript.scrollHeight;
    } catch (error) {
      if (navigation !== navigationVersion) return;
      handleError(error, t("operationFailed"));
    }
  }

  async function continueMessage(article, button) {
    const conversationId = article.dataset.conversationId || state.conversationId;
    if (
      !conversationId ||
      state.conversationId !== conversationId ||
      isConversationBusy(conversationId)
    ) return;

    const body = article.querySelector(".message-content");
    if (!body) return;

    const oldLabel = button.textContent;
    button.disabled = true;
    button.textContent = t("continuing");
    setBusy(true, conversationId);
    showNotice("");

    try {
      const data = await api(
        `/api/conversations/${encodeURIComponent(conversationId)}/continue`,
        { method: "POST" }
      );

      if (state.conversationId === conversationId) {
        if (body.isConnected) {
          renderMessageContent(body, data.content || "");

          if (data.continuation_available === true) {
            button.textContent = t("continueAnswer");
            button.disabled = false;
          } else {
            button.remove();
          }
        } else {
          // Navigation may have replaced the original DOM node while the
          // continuation was running. Reload the current history instead of
          // mutating a detached message element.
          await openConversation(conversationId);
        }
      }

      await refreshConversations();
      if (state.conversationId === conversationId) {
        scrollToLatest();
      }
    } catch (error) {
      if (body.isConnected) {
        button.disabled = false;
        button.textContent = oldLabel;
      }
      if (state.conversationId === conversationId) {
        handleError(error, t("continueFailed"));
      }
    } finally {
      setBusy(false, conversationId);
    }
  }

  async function sendMessage(text, retryOptions = {}) {
    const content = text.trim();
    if (!content) return;
    if (
      retryOptions.conversationId &&
      state.conversationId !== retryOptions.conversationId
    ) return;
    if (isConversationBusy(state.conversationId)) return;

    if (!state.conversationId) {
      await createConversation();
    }

    const conversationId = retryOptions.conversationId || state.conversationId;
    if (
      !conversationId ||
      state.conversationId !== conversationId ||
      isConversationBusy(conversationId)
    ) return;

    input.value = "";
    resizeInput();
    const userArticle = retryOptions.reuseUserArticle &&
      retryOptions.reuseUserArticle.isConnected
        ? retryOptions.reuseUserArticle
        : addMessage("user", content);
    const pending = addMessage("assistant", "", { pending: true });
    setBusy(true, conversationId);
    showNotice("");

    try {
      const data = await api(
        `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
        { method: "POST", body: JSON.stringify({ content }) }
      );

      pending.remove();

      if (state.conversationId !== conversationId) {
        await refreshConversations();
        return;
      }

      if (data.done) {
        if (data.title) $("current-title").textContent = data.title;
        addMessage("assistant", data.content || "", {
          continuationAvailable: data.continuation_available === true
        });
        setConnection(true, t("ready"));
      } else {
        addMessage(
          "assistant",
          t("genericFailure")
        );
      }

      await refreshConversations();
    } catch (error) {
      pending.remove();

      if (state.conversationId !== conversationId) {
        await refreshConversations();
        return;
      }

      const failed = addMessage(
        "assistant",
        t("requestFailed")
      );

      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "text-button";
      retry.dataset.i18n = "retry";
      retry.textContent = t("retry");
      retry.addEventListener("click", () => {
        failed.remove();
        sendMessage(content, {
          conversationId,
          reuseUserArticle: userArticle
        });
      });

      const actions = document.createElement("div");
      actions.className = "message-actions";
      actions.appendChild(retry);
      failed.appendChild(actions);
      handleError(error, t("sendFailed"));
    } finally {
      setBusy(false, conversationId);
      if (state.conversationId === conversationId) {
        input.focus();
      }
    }
  }

  function handleError(error, fallback) {
    const message = error.status === 429
      ? t("rateLimit")
      : error.status === 503
        ? t("unavailable")
        : error.status === 401 || error.status === 404
          ? t("noAccess")
          : fallback;

    showNotice(message);
    setConnection(false, t("disconnected"));
    showToast(message);
  }

  function resizeInput() {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
  }

  function setVoiceListening(listening) {
    voiceButton.classList.toggle("listening", listening);
    voiceButton.setAttribute("aria-pressed", String(listening));
    voiceButton.setAttribute("aria-label", listening ? t("voiceListening") : t("voiceIdle"));
  }

  function startVoiceInput() {
    if (!SpeechRecognitionAPI) {
      showToast(t("voiceUnsupported"));
      return;
    }
    if (state.voiceRecognition) {
      state.voiceRecognition.stop();
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    state.voiceRecognition = recognition;
    state.voiceText = "";
    state.voiceError = "";
    recognition.lang = state.language === "ar" ? "ar-EG" : "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setVoiceListening(true);
    recognition.onresult = (event) => {
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (event.results[index].isFinal) {
          state.voiceText += event.results[index][0].transcript;
        }
      }
    };
    recognition.onerror = (event) => {
      state.voiceError = event.error === "not-allowed" || event.error === "service-not-allowed"
        ? t("voicePermission")
        : event.error === "no-speech" ? t("voiceNoSpeech") : t("voiceFailed");
    };
    recognition.onend = () => {
      state.voiceRecognition = null;
      setVoiceListening(false);
      if (state.voiceError) {
        showToast(state.voiceError);
        return;
      }
      const spoken = state.voiceText.trim();
      if (!spoken) {
        showToast(t("voiceNoSpeech"));
        return;
      }
      input.value = [input.value.trim(), spoken].filter(Boolean).join(" ");
      resizeInput();
      sendMessage(input.value);
    };
    try {
      recognition.start();
    } catch (_) {
      state.voiceRecognition = null;
      setVoiceListening(false);
      showToast(t("voiceFailed"));
    }
  }

  function closeSidebar() {
    $("sidebar").classList.remove("open");
  }

  $("composer").addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      $("composer").requestSubmit();
    }
  });
  input.addEventListener("input", resizeInput);
  voiceButton.addEventListener("click", startVoiceInput);
  if (!SpeechRecognitionAPI) {
    voiceButton.disabled = true;
    voiceButton.title = t("voiceUnsupported");
  }

  $("new-chat").addEventListener("click", async () => {
    try {
      await createConversation();
    } catch (error) {
      handleError(error, t("deleteFailed"));
    }
  });

  $("menu-toggle").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
  });

  $("language-toggle").addEventListener("click", () => {
    const previousTitle = $("current-title").textContent;
    const previousStatus = $("connection-label").textContent;
    const wasConnected = previousStatus === TEXT[state.language].ready;
    state.language = state.language === "ar" ? "en" : "ar";
    try { localStorage.setItem("hadota-language", state.language); } catch (_) {}
    applyLanguage();
    renderConversationList();
    if ([TEXT.ar.newChat, TEXT.en.newChat].includes(previousTitle)) {
      $("current-title").textContent = t("newChat");
    }
    if (wasConnected || previousStatus === TEXT[state.language === "ar" ? "en" : "ar"].disconnected) {
      setConnection(wasConnected, wasConnected ? t("ready") : t("disconnected"));
    }
    syncBusyUI();
  });

  document.querySelectorAll("[data-prompt-key]").forEach((button) => {
    button.addEventListener("click", () => {
      const prompt = button.dataset.prompt || "";
      if (prompt) sendMessage(prompt);
    });
  });

  $("end-session").addEventListener("click", async () => {
    if (state.activeRequests.size > 0 || state.closing) return;
    if (!confirm(t("confirmEnd"))) return;

    state.closing = true;
    try {
      await api("/api/session", { method: "DELETE" });
      state.sessionReady = false;
      state.sessionId = null;
      state.conversationId = null;
      state.conversations = [];
      renderConversationList();
      showWelcome();
      $("current-title").textContent = t("newChat");
      await ensureSession();
      await createConversation();
      showToast(t("ended"));
    } catch (error) {
      handleError(error, t("endFailed"));
    } finally {
      state.closing = false;
    }
  });

  window.addEventListener("pagehide", (event) => {
    if (!event.persisted && state.sessionReady && !state.closing) {
      fetch("/api/session/close", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-Hadota-Session": state.sessionId },
        keepalive: true
      }).catch(() => {});
    }
  });

  async function init() {
    try {
      await ensureSession();
      await refreshConversations();
      setConnection(true, t("ready"));

      if (state.conversations.length) {
        await openConversation(state.conversations[0].conversation_id);
      } else {
        await createConversation();
      }
    } catch (error) {
      handleError(error, t("startupFailed"));
    }
  }

  applyLanguage();
  init();
})();
