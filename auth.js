import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const SUPABASE_URL = "https://plkgvvrytqawwapfnkah.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_hYmQIHmdadPB0kzER2eIqg_mHELG0wq";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const modal = document.querySelector("#authModal");
const form = document.querySelector("#authForm");
const status = document.querySelector("#authStatus");
const submit = document.querySelector("#authSubmit");
const accountButton = document.querySelector("#account");
const nameField = document.querySelector("#displayName");
const nameWrap = document.querySelector("#nameWrap");
const title = document.querySelector("#authTitle");
const switcher = document.querySelector("#authSwitch");
let mode = "login";

function message(text, error = false) {
  status.textContent = text;
  status.className = error ? "auth-status error" : "auth-status";
}
function setMode(next) {
  mode = next;
  title.textContent = mode === "login" ? "Bem-vindo de volta" : "Criar a tua conta";
  submit.textContent = mode === "login" ? "Entrar" : "Criar conta";
  nameWrap.hidden = mode === "login";
  nameField.required = mode === "signup";
  switcher.textContent = mode === "login"
    ? "Ainda não tens conta? Criar conta"
    : "Já tens conta? Iniciar sessão";
  message("");
}
function openModal() {
  setMode("login");
  modal.hidden = false;
  document.body.classList.add("modal-open");
}
function closeModal() {
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}
accountButton.addEventListener("click", () => {
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) {
      if (confirm("Queres terminar a sessão?")) supabase.auth.signOut();
    } else openModal();
  });
});
document.querySelector("#authClose").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
switcher.addEventListener("click", () => setMode(mode === "login" ? "signup" : "login"));

async function saveProfile(user, displayName) {
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    display_name: displayName || user.user_metadata?.display_name || user.email?.split("@")[0] || "Utilizador",
    updated_at: new Date().toISOString()
  }, { onConflict: "id" });
  if (error) throw error;
}
async function refreshAccount(session) {
  if (!session?.user) {
    accountButton.textContent = "Entrar / Criar conta";
    return;
  }
  const user = session.user;
  let displayName = user.user_metadata?.display_name;
  const { data } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  if (data?.display_name) displayName = data.display_name;
  accountButton.textContent = displayName || user.email || "A minha conta";
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  submit.disabled = true;
  message(mode === "login" ? "A iniciar sessão..." : "A criar a tua conta...");
  const email = document.querySelector("#authEmail").value.trim();
  const password = document.querySelector("#authPassword").value;
  const displayName = nameField.value.trim();
  try {
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { display_name: displayName } }
      });
      if (error) throw error;
      if (data.session && data.user) {
        await saveProfile(data.user, displayName);
        message("Conta criada com sucesso.");
        await refreshAccount(data.session);
        setTimeout(closeModal, 700);
      } else {
        message("Registo iniciado. Confirma o teu endereço de e-mail através da mensagem enviada pelo Supabase.");
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await saveProfile(data.user, data.user.user_metadata?.display_name);
      await refreshAccount(data.session);
      message("Sessão iniciada com sucesso.");
      setTimeout(closeModal, 500);
    }
  } catch (error) {
    message(error.message || "Não foi possível concluir a operação.", true);
  } finally {
    submit.disabled = false;
  }
});

supabase.auth.onAuthStateChange((_event, session) => {
  refreshAccount(session).catch(error => console.warn("Perfil:", error.message));
});
supabase.auth.getSession().then(({ data, error }) => {
  if (error) message(error.message, true);
  return refreshAccount(data?.session);
}).catch(error => console.warn("Sessão:", error.message));
