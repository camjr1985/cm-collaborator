/* Test-only heuristic for synthetic fixtures, not a production language detector.
 * Explicit expected labels in language-followup.ui.mjs remain the stronger oracle.
 * Unlike catalogue-only checks this also flags newly introduced Portuguese phrases. */
const portuguese=/\b(?:gravar|carregar|usuários|usuário|alterações|configuração|vencimentos|concluídos|mostramos|responsável|requisição|solicitações|pesquisar|ficheiro|ecrã)\b/iu;
export function untranslatedSourceLabels(values,catalogue,lang,allow=new Set()) {
 if(!['en','es'].includes(lang))return [];
 return [...new Set(values.filter(s=>!allow.has(s)&&((catalogue[s]&&catalogue[s][lang==='en'?0:1]!==s)||portuguese.test(s))))];
}
