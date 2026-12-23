const API_URL = import.meta.env.VITE_API_URL || '';

export async function apiFetch(caminho, opcoes = {}) {
  const token = localStorage.getItem('controle_token');
  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opcoes.headers || {}),
    },
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Erro inesperado.');
  return dados;
}
