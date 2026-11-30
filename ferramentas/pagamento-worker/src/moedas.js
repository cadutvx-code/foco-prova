// Moedas: saldo diário para tudo que usa IA (grátis 50, Pro 300, administrador sem limite; volta cheio todo dia, não acumula).
// O servidor é quem conta: moedas/{dia}/alunos/{email} { gastas } (só o Worker lê e grava; as regras do Firestore não liberam).
// Sem rede aqui dentro: recebe o banco pronto, para dar para testar.
export const MOEDAS = { gratis: 50, pro: 300, maxPorVez: 400 };
// o dia vira à meia-noite de Brasília (o site mostra o mesmo dia)
export const diaMoedas = (agora = Date.now()) => new Date(agora).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const fimPro = d => d ? Number(d.expira) || (Number(d.data) ? Number(d.data) + 30 * 86400000 : 0) : 0;
async function limiteDe(db, email, agora) { return fimPro((await db.ler("liberados/" + email))?.dados) > agora ? MOEDAS.pro : MOEDAS.gratis; }

// acao "saldo": quanto já gastou hoje. acao "gastar" { qtd }: desconta de forma atômica; se passar do limite, devolve e recusa.
export async function rotaMoedas(db, email, admin, corpo = {}, agora = Date.now()) {
  const dia = diaMoedas(agora), caminho = `moedas/${dia}/alunos/${email}`;
  if (admin) return { ok: true, admin: true, dia, gastas: 0, limite: null };
  if (corpo.acao === "saldo") {
    const [d, limite] = await Promise.all([db.ler(caminho), limiteDe(db, email, agora)]);
    return { ok: true, dia, gastas: Number(d?.dados?.gastas) || 0, limite };
  }
  if (corpo.acao !== "gastar") return { ok: false, motivo: "acao" };
  const qtd = Math.round(Number(corpo.qtd));
  if (!(qtd >= 1 && qtd <= MOEDAS.maxPorVez)) return { ok: false, motivo: "qtd" };
  // soma primeiro (dois pedidos ao mesmo tempo não furam o limite) e só olha o Pro quando passou do grátis
  const n = await db.somar(caminho, "gastas", qtd);
  const limite = n > MOEDAS.gratis ? await limiteDe(db, email, agora) : MOEDAS.gratis;
  if (n <= limite) return { ok: true, dia, gastas: n, limite };
  const volta = await db.somar(caminho, "gastas", -qtd); // não tinha saldo: devolve
  return { ok: false, motivo: "saldo", dia, gastas: volta, limite };
}
