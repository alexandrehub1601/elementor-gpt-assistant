<?php
/**
 * Melhorias no texto das matérias:
 * - nomes de artistas e marcas que já existem como tag viram link para a tag (só a primeira vez que aparecem).
 *   Só conta quando o nome aparece no texto como nome próprio (com maiúscula). Ficam de fora palavras comuns,
 *   datas, meses, números, cidades, estados, países e casas de show;
 * - um "Leia também" discreto depois do segundo parágrafo.
 */
if (!defined('ABSPATH')) {
	exit;
}

final class CPH_Conteudo {

	const CACHE   = 'cph_mapa_tags_v2';
	const MAX     = 10; // links de tag por matéria
	const PALAVRAS = 4; // nomes de tag com até 4 palavras

	/** Tags genéricas demais para virar link no meio do texto. */
	public static function ignoradas() {
		$base = array('música', 'musica', 'show', 'shows', 'festival', 'festivais', 'marca', 'marcas', 'entrevista', 'entrevistas', 'brasil', 'pop', 'destaque', 'notícias', 'noticias', 'cobertura', 'coberturas', 'lançamento', 'lançamentos', 'mercado', 'eventos', 'evento');
		$tempo = array('janeiro', 'fevereiro', 'março', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
			'segunda', 'terça', 'terca', 'quarta', 'quinta', 'sexta', 'sábado', 'sabado', 'domingo', 'hoje', 'amanhã', 'ontem', 'carnaval', 'natal', 'réveillon', 'reveillon', 'verão', 'inverno');
		$lugares = array('são paulo', 'sp', 'rio de janeiro', 'rio', 'rj', 'belo horizonte', 'bh', 'minas gerais', 'mg', 'brasília', 'brasilia', 'df', 'salvador', 'bahia',
			'recife', 'pernambuco', 'fortaleza', 'ceará', 'ceara', 'curitiba', 'paraná', 'parana', 'porto alegre', 'rio grande do sul', 'florianópolis', 'florianopolis',
			'santa catarina', 'goiânia', 'goiania', 'goiás', 'goias', 'manaus', 'amazonas', 'belém', 'belem', 'pará', 'campinas', 'santos', 'vitória', 'vitoria',
			'espírito santo', 'espirito santo', 'joão pessoa', 'joao pessoa', 'maceió', 'maceio', 'aracaju', 'teresina', 'são luís', 'sao luis', 'cuiabá', 'cuiaba',
			'campo grande', 'nordeste', 'sudeste', 'sul', 'norte', 'centro-oeste', 'estados unidos', 'eua', 'portugal', 'lisboa', 'londres', 'nova york', 'nova iorque',
			'los angeles', 'las vegas', 'coreia', 'coreia do sul', 'japão', 'japao', 'méxico', 'mexico', 'argentina', 'chile', 'europa', 'américa latina', 'america latina');
		$comuns = array('turnê', 'turne', 'turnês', 'arena', 'arenas', 'estádio', 'estadio', 'estádios', 'pré-venda', 'pre-venda', 'venda', 'ingresso', 'ingressos',
			'clientes', 'carreira', 'anos de carreira', 'álbum', 'album', 'single', 'clipe', 'videoclipe', 'disco', 'ep', 'faixa', 'feat', 'live', 'novela', 'série', 'serie',
			'filme', 'cinema', 'tv', 'streaming', 'podcast', 'teaser', 'trailer', 'estreia', 'reality', 'premiação', 'premiacao', 'prêmio', 'premio', 'line-up', 'lineup', 'agenda',
			'dupla', 'banda', 'cantor', 'cantora', 'rapper', 'dj', 'fãs', 'fas', 'fã', 'k-pop', 'kpop', 'funk', 'sertanejo', 'pagode', 'samba', 'rock', 'rap', 'trap', 'forró', 'forro', 'axé', 'axe', 'mpb', 'gospel', 'eletrônica', 'eletronica');
		$extra = array_filter(array_map('trim', explode(',', (string) CPH::opcoes()['tags_ignorar'])));
		return array_map(array(__CLASS__, 'norm'), array_merge($base, $tempo, $lugares, $comuns, $extra));
	}

	/** Casas de show e lugares: não são artista nem marca. */
	private static function eh_lugar($nome) {
		return (bool) preg_match('/(^|\s)(parque|arena|estádio|estadio|teatro|ginásio|ginasio|autódromo|autodromo|hall|praça|praca|espaço|espaco|centro|casa|clube|pavilhão|pavilhao|anfiteatro|sambódromo|sambodromo|jockey|expo)(\s|$)/u', $nome);
	}

	/** Do jeito que está escrito no texto, parece nome próprio? */
	private static function parece_nome($trecho, $comeco_de_frase) {
		if (!preg_match('/\p{Lu}/u', $trecho)) {
			return false; // tudo minúsculo: palavra comum ("turnê", "arenas")
		}
		foreach (preg_split('/\s+/u', $trecho) as $w) {
			if (mb_strlen($w, 'UTF-8') >= 4 && !preg_match('/^[\p{Lu}\p{N}]/u', $w)) {
				return false; // "40 anos de carreira"
			}
		}
		// Uma palavra só, no começo da frase, pode estar maiúscula só por estar ali ("Clientes").
		if ($comeco_de_frase && !preg_match('/\s/u', $trecho) && !preg_match('/.\p{Lu}|\p{N}|&/u', $trecho)) {
			return false;
		}
		return true;
	}

	public function __construct() {
		add_filter('the_content', array($this, 'filtrar'), 20);
		foreach (array('created_post_tag', 'edited_post_tag', 'delete_post_tag') as $g) {
			add_action($g, array(__CLASS__, 'limpar'));
		}
	}

	public static function limpar() {
		delete_transient(self::CACHE);
	}

	private static function norm($s) {
		return function_exists('mb_strtolower') ? mb_strtolower(trim($s), 'UTF-8') : strtolower(trim($s));
	}

	/** Mapa "nome da tag em minúsculas" => link. Fica em cache por 12 horas. */
	private static function mapa() {
		$m = get_transient(self::CACHE);
		if (is_array($m)) {
			return $m;
		}
		$m = array();
		$ign = self::ignoradas();
		$tags = get_terms(array('taxonomy' => 'post_tag', 'hide_empty' => true, 'fields' => 'all', 'number' => 20000));
		if (!is_wp_error($tags)) {
			foreach ($tags as $t) {
				$nome = self::norm(html_entity_decode($t->name, ENT_QUOTES, 'UTF-8'));
				$qtd = count(preg_split('/\s+/u', $nome));
				if (mb_strlen($nome, 'UTF-8') < 3 || $qtd > self::PALAVRAS || in_array($nome, $ign, true)
					|| !preg_match('/\p{L}/u', $nome) || preg_match('/^\d/u', $nome) || self::eh_lugar($nome)) {
					continue;
				}
				$m[$nome] = get_term_link($t);
			}
		}
		set_transient(self::CACHE, $m, 12 * HOUR_IN_SECONDS);
		return $m;
	}

	public function filtrar($html) {
		if (is_admin() || !is_singular('post') || !in_the_loop() || !is_main_query() || get_post_type() !== 'post') {
			return $html;
		}
		$o = CPH::opcoes();
		if ($o['tags_link']) {
			$html = $this->linkar_tags($html);
		}
		if ($o['leia_tambem']) {
			$html = $this->leia_tambem($html);
		}
		return $html;
	}

	/** Percorre só o texto fora de links, títulos, legendas, scripts e embeds, e liga a primeira menção de cada tag. */
	private function linkar_tags($html) {
		$mapa = self::mapa();
		if (!$mapa) {
			return $html;
		}
		$partes = preg_split('/(<[^>]+>)/u', $html, -1, PREG_SPLIT_DELIM_CAPTURE);
		$bloqueio = 0;
		$feitos = array();
		$total = 0;
		$fim_frase = true;
		$proibidas = 'a|h1|h2|h3|h4|h5|h6|script|style|figcaption|blockquote|iframe|code|pre|button|cite|table';
		foreach ($partes as $i => $p) {
			if ($p === '') {
				continue;
			}
			if ($p[0] === '<') {
				if (preg_match('#^</?(p|li|div|br|td|dd|dt|h[1-6])[\s>/]#i', $p)) {
					$fim_frase = true; // bloco novo: começo de frase
				}
				if (preg_match('#^<(' . $proibidas . ')[\s>]#i', $p)) {
					$bloqueio++;
				} elseif (preg_match('#^</(' . $proibidas . ')>#i', $p)) {
					$bloqueio = max(0, $bloqueio - 1);
				}
				continue;
			}
			if (trim($p) === '') {
				continue;
			}
			$inicio = $fim_frase;
			$fim_frase = (bool) preg_match('/[.!?:]["”»)]*\s*$/u', $p);
			if ($bloqueio || $total >= self::MAX) {
				continue;
			}
			$partes[$i] = $this->linkar_trecho($p, $mapa, $feitos, $total, $inicio);
		}
		return implode('', $partes);
	}

	private function linkar_trecho($texto, $mapa, &$feitos, &$total, $inicio = false) {
		$tinha_amp = strpos($texto, '&amp;') !== false;
		$texto = str_replace('&amp;', '&', $texto); // "Bruno &amp; Marrone" vira "Bruno & Marrone" para comparar
		// Palavras com a posição de cada uma (letras, números, apóstrofo, ponto e hífen no meio).
		if (!preg_match_all("/[\\p{L}\\p{N}](?:[\\p{L}\\p{N}'’.&-]*[\\p{L}\\p{N}])?/u", $texto, $m, PREG_OFFSET_CAPTURE)) {
			return $texto;
		}
		$pal = $m[0];
		$n = count($pal);
		$trocas = array();
		for ($i = 0; $i < $n && $total < self::MAX; $i++) {
			for ($k = min(self::PALAVRAS, $n - $i); $k >= 1; $k--) {
				$ini = $pal[$i][1];
				$fim = $pal[$i + $k - 1][1] + strlen($pal[$i + $k - 1][0]);
				$trecho = substr($texto, $ini, $fim - $ini);
				if (preg_match('/[^\s\p{L}\p{N}\'’.&-]/u', $trecho)) {
					continue; // não atravessa vírgula, parêntese etc.
				}
				$chave = self::norm(preg_replace('/\s+/u', ' ', $trecho));
				$antes = rtrim(substr($texto, 0, $ini));
				$comeco = ($antes === '') ? $inicio : (bool) preg_match('/[.!?:]["”»)]*$/u', $antes);
				if (isset($mapa[$chave]) && !isset($feitos[$chave]) && self::parece_nome($trecho, $comeco)) {
					$feitos[$chave] = true;
					$total++;
					$trocas[] = array($ini, $fim - $ini, esc_url($mapa[$chave]));
					$i += $k - 1;
					break;
				}
			}
		}
		$pedacos = array();
		$pos = strlen($texto);
		foreach (array_reverse($trocas) as $t) {
			$pedacos[] = self::amp(substr($texto, $t[0] + $t[1], $pos - $t[0] - $t[1]), $tinha_amp);
			$pedacos[] = '<a class="cph-taglink" href="' . $t[2] . '">' . self::amp(substr($texto, $t[0], $t[1]), $tinha_amp) . '</a>';
			$pos = $t[0];
		}
		$pedacos[] = self::amp(substr($texto, 0, $pos), $tinha_amp);
		return implode('', array_reverse($pedacos));
	}

	private static function amp($s, $tinha) {
		return $tinha ? preg_replace('/&(?!#?\w+;)/', '&amp;', $s) : $s;
	}

	/** Um "Leia também" discreto logo depois do segundo parágrafo. */
	private function leia_tambem($html) {
		$id = get_the_ID();
		$cats = wp_get_post_categories($id);
		$rel = get_posts(array(
			'post_type' => 'post', 'post_status' => 'publish', 'numberposts' => 1, 'post__not_in' => array($id),
			'category__in' => $cats ? $cats : array(0), 'ignore_sticky_posts' => true,
		));
		if (!$rel) {
			return $html;
		}
		$p = $rel[0];
		$img = get_the_post_thumbnail_url($p, 'thumbnail');
		$box = '<aside class="cph-leia" aria-label="Leia também"><a href="' . esc_url(get_permalink($p)) . '">'
			. ($img ? '<img src="' . esc_url($img) . '" alt="" loading="lazy" width="72" height="72">' : '')
			. '<span><em>Leia também</em><strong>' . esc_html(html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8')) . '</strong></span>'
			. '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></aside>';
		// Depois do segundo </p> que estiver no nível de cima do texto.
		$pos = 0;
		for ($i = 0; $i < 2; $i++) {
			$pos = stripos($html, '</p>', $pos);
			if ($pos === false) {
				return $html;
			}
			$pos += 4;
		}
		return substr($html, 0, $pos) . $box . substr($html, $pos);
	}
}
