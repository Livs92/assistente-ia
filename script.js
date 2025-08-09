const apiKeyInput = document.getElementById("apiKey");
const perguntaInput = document.getElementById("pergunta");
const btnPerguntar = document.getElementById("perguntar");
const btnLimpar = document.getElementById("limpar");
const btnCopiar = document.getElementById("copiar");
const chatContainer = document.getElementById("chatContainer");
const loading = document.getElementById("loading");
const erroDiv = document.getElementById("erro");

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    fazerPergunta();
  }
});

window.addEventListener("load", () => {
  const savedKey = localStorage.getItem("gemini_api_key");
  if (savedKey) apiKeyInput.value = savedKey;
});

btnPerguntar.addEventListener("click", fazerPergunta);
btnLimpar.addEventListener("click", limparMensagens);
btnCopiar.addEventListener("click", copiarUltimaResposta);

async function fazerPergunta() {
  const apiKey = apiKeyInput.value.trim();
  const pergunta = perguntaInput.value.trim();

  erroDiv.classList.add("oculto");

  if (!apiKey || !pergunta) {
    erroDiv.textContent = "❌ Preencha todos os campos.";
    erroDiv.classList.remove("oculto");
    return;
  }

  localStorage.setItem("gemini_api_key", apiKey);

  btnPerguntar.disabled = true;
  loading.classList.remove("oculto");

  const userMsg = document.createElement("div");
  userMsg.classList.add("message", "user-message");
  userMsg.textContent = pergunta;
  chatContainer.appendChild(userMsg);

  perguntaInput.value = "";

  scrollChatToBottom();

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: pergunta }] }],
        }),
      }
    );

    const data = await response.json();
    console.log("🔍 Resposta da API:", data);

    if (response.ok) {
      const respostaIA =
        data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        "Resposta não encontrada.";

      const botMsg = document.createElement("div");
      botMsg.classList.add("message", "bot-message");
      botMsg.textContent = respostaIA;
      chatContainer.appendChild(botMsg);

      btnLimpar.style.display = "inline";
      btnCopiar.style.display = "inline";

      scrollChatToBottom();
    } else {
      throw new Error(data.error?.message || "Erro ao obter resposta.");
    }
  } catch (err) {
    erroDiv.textContent = `❌ ${err.message}`;
    erroDiv.classList.remove("oculto");
  } finally {
    btnPerguntar.disabled = false;
    loading.classList.add("oculto");
  }
}

function limparMensagens() {
  chatContainer.innerHTML = "";
  perguntaInput.value = "";
  perguntaInput.focus();
  btnLimpar.style.display = "none";
  btnCopiar.style.display = "none";
}

function copiarUltimaResposta() {
  const mensagens = chatContainer.querySelectorAll(".bot-message");
  if (mensagens.length > 0) {
    const ultimaResposta = mensagens[mensagens.length - 1].textContent;
    navigator.clipboard
      .writeText(ultimaResposta)
      .then(() => alert("Resposta copiada!"))
      .catch(() => alert("Erro ao copiar."));
  } else {
    alert("Nenhuma resposta para copiar.");
  }
}

function scrollChatToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}
