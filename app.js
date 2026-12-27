var cdn = 'https://commondatastorage.googleapis.' + 'com/gtv-videos-bucket/sample/';
var videosBase = [
  { id: 1, tipo: 'paravoce', autor: '@universo.meva', verif: true, pais: 'Brasil', topico: 'Universo', desc: 'Aventura e descobertas incriveis #ciencia #mundo', legenda: 'Explorando novos horizontes todos os dias!', musica: 'Cosmos Ambient - MEVA', likes: 1420, views: '245,1 mil', url: cdn + 'ForBiggerBlazes.mp4' },
  { id: 2, tipo: 'live', autor: '@tokyo.live', verif: true, pais: 'Japao', topico: 'Geral', desc: 'AO VIVO: Acao e tecnologia em tempo real #live #tech', legenda: 'Transmissao ao vivo direto na MEVA!', musica: 'Tokyo Night Beat', likes: 3890, views: '89,4 mil', url: cdn + 'ForBiggerEscapes.mp4' },
  { id: 3, tipo: 'paravoce', autor: '@oceano.livre', verif: false, pais: 'Australia', topico: 'Natureza', desc: 'Diversao e momentos leves ao ar livre #natureza #alegria', legenda: 'Momentos incriveis registrados na MEVA.', musica: 'Som do Mar - MEVA', likes: 980, views: '42,3 mil', url: cdn + 'ForBiggerFun.mp4' },
  { id: 4, tipo: 'live', autor: '@tech.games', verif: true, pais: 'Alemanha', topico: 'Games', desc: 'AO VIVO: Games, velocidade e adrenalina #games #tech', legenda: 'Acelerando no maximo em tempo real!', musica: 'Cyber Synth - MEVA', likes: 2510, views: '112,0 mil', url: cdn + 'ForBiggerJoyrides.mp4' },
  { id: 5, tipo: 'paravoce', autor: '@aurora.norte', verif: true, pais: 'Islandia', topico: 'Natureza', desc: 'Historias epicas e animacao em alta definicao #cinema #arte', legenda: 'Qualidade maxima direto no seu celular.', musica: 'Aurora Sky - MEVA', likes: 5120, views: '510,8 mil', url: cdn + 'BigBuckBunny.mp4' }
];

var efeitosLista = [
  { nome: 'Normal', css: 'none', icon: '' },
  { nome: 'Maquiagem', css: 'brightness(1.08) contrast(1.06) saturate(1.22)', icon: '' },
  { nome: 'Cachorrinho', css: 'none', icon: '🐶' },
  { nome: 'Neon', css: 'hue-rotate(190deg) saturate(1.8) contrast(1.2)', icon: '⚡' },
  { nome: 'Suave', css: 'brightness(1.12) blur(0.4px)', icon: '✨' },
  { nome: 'Vintage', css: 'sepia(0.55) contrast(1.1)', icon: '📷' },
  { nome: 'Cartoon', css: 'contrast(1.65) saturate(1.7)', icon: '🎨' },
  { nome: 'Blur', css: 'blur(3px)', icon: '🌫️' },
  { nome: 'Festa', css: 'hue-rotate(45deg) saturate(1.6)', icon: '🎉' }
];

var filtroTopo = 'paravoce';
var filtroOrdem = 'mundo';
var subAbaPerfil = 'videos';
var videoSelecionado = null;
var musicaSelecionada = 'Som Original - MEVA';
var videoGaleriaUrl = '';
var velocidadeAtual = 1;
var fxAtual = efeitosLista[0];

function carregarDados(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) || padrao; } catch (e) { return padrao; }
}

function salvarDados(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor));
}

function todosVideos() {
  var custom = carregarDados('meva_videos_user', []);
  var ocultos = carregarDados('meva_ocultos', []);
  return custom.concat(videosBase).filter(function(v) { return ocultos.indexOf(v.autor) === -1; });
}

function renderFeed(listaCustom) {
  var lista = listaCustom || todosVideos();
  if (!listaCustom) {
    var seguindo = carregarDados('meva_seguindo', ['@universo.meva']);
    if (filtroTopo === 'seguindo') lista = lista.filter(function(v) { return seguindo.indexOf(v.autor) !== -1; });
    if (filtroTopo === 'live') lista = lista.filter(function(v) { return v.tipo === 'live'; });
    if (filtroOrdem === 'recentes') lista = lista.slice().sort(function(a, b) { return b.id - a.id; });
    if (filtroOrdem === 'antigos') lista = lista.slice().sort(function(a, b) { return a.id - b.id; });
  }
  var box = document.getElementById('feedScroll');
  if (!lista.length) { box.innerHTML = '<div class="slide" style="display:flex;align-items:center;justify-content:center;padding:24px;">Nenhum video nesta aba.</div>'; return; }
  var likes = carregarDados('meva_likes', []);
  var reposts = carregarDados('meva_reposts', []);
  var seguindo = carregarDados('meva_seguindo', ['@universo.meva']);
  box.innerHTML = lista.map(function(v) {
    var liked = likes.indexOf(v.id) !== -1;
    var reposted = reposts.indexOf(v.id) !== -1;
    var seg = seguindo.indexOf(v.autor) !== -1;
    return '<div class="slide" data-id="' + v.id + '">' +
      '<video src="' + v.url + '" autoplay preload="auto" playsinline loop muted onclick="this.muted=!this.muted" ontimeupdate="atualizarBarra(this)"></video>' +
      '<div class="watermark"><img src="logo.jpg" onerror="this.style.display=\'none\'" />MEVA • ' + v.autor + '</div>' +
      (v.legenda ? '<div class="caption-cc">' + v.legenda + '</div>' : '') +
      '<div class="video-info">' +
        (v.tipo === 'live' ? '<span class="badge-live">AO VIVO • ' + v.pais + '</span>' : '<span style="font-size:11px;color:#38bdf8;">' + v.pais + ' • ' + v.views + '</span>') +
        '<div style="font-weight:800;font-size:15px;">' + v.autor + (v.verif ? '<span class="badge-verif">V</span>' : '') + '</div>' +
        '<div style="font-size:13px;margin-top:3px;">' + v.desc + '</div>' +
        '<div class="music-line" onclick="abrirMusica(\'' + v.musica.replace(/'/g, '') + '\')">🎵 ' + v.musica + '</div>' +
      '</div>' +
      '<div class="side-actions">' +
        '<div class="avatar-wrap"><div class="avatar-btn">' + v.autor.charAt(1).toUpperCase() + '</div>' + (!seg ? '<button class="follow-plus" onclick="seguirAutor(\'' + v.autor + '\')">+</button>' : '') + '</div>' +
        '<div><button class="act-btn" onclick="curtirVideo(' + v.id + ')">' + (liked ? '❤️' : '🤍') + '</button><div class="act-count">' + (v.likes + (liked ? 1 : 0)) + '</div></div>' +
        '<div><button class="act-btn" onclick="abrirComentarios(' + v.id + ')">💬</button><div class="act-count">Chat</div></div>' +
        '<div><button class="act-btn" onclick="republicarVideo(' + v.id + ')">' + (reposted ? '🔁' : '🔖') + '</button><div class="act-count">' + (reposted ? 'Rep.' : 'Salvar') + '</div></div>' +
        '<div><button class="act-btn" onclick="abrirOpcoes(' + v.id + ',\'' + v.autor + '\')">•••</button><div class="act-count">Mais</div></div>' +
        '<div class="disc-btn" onclick="abrirMusica(\'' + v.musica.replace(/'/g, '') + '\')"></div>' +
      '</div>' +
      '<div class="prog-bar"><div class="prog-fill"></div></div>' +
    '</div>';
  }).join('');
  box.scrollTop = 0;
  setTimeout(gerenciarReproducao, 150);
}
function gerenciarReproducao() {
  var slides = document.querySelectorAll('.slide');
  var hist = carregarDados('meva_historico', []);
  slides.forEach(function(s) {
    var v = s.querySelector('video');
    if (!v) return;
    var r = s.getBoundingClientRect();
    if (r.top >= -120 && r.top <= window.innerHeight * 0.45) {
      v.play().catch(function() {});
      var id = parseInt(s.getAttribute('data-id'), 10);
      if (hist.indexOf(id) === -1) { hist.unshift(id); salvarDados('meva_historico', hist.slice(0, 30)); }
    } else { v.pause(); }
  });
}

function atualizarBarra(vid) {
  var bar = vid.parentElement.querySelector('.prog-fill');
  if (bar && vid.duration) bar.style.width = ((vid.currentTime / vid.duration) * 100) + '%';
}

function filtrarTopo(t) {
  filtroTopo = t;
  document.getElementById('tabSeguindo').className = 'feed-tab' + (t === 'seguindo' ? ' active' : '');
  document.getElementById('tabParaVoce').className = 'feed-tab' + (t === 'paravoce' ? ' active' : '');
  document.getElementById('tabAoVivo').className = 'feed-tab' + (t === 'live' ? ' active' : '');
  renderFeed();
}

function filtrarOrdem(o, btn) {
  filtroOrdem = o;
  document.querySelectorAll('.pill').forEach(function(p) { p.classList.remove('active'); });
  btn.classList.add('active');
  renderFeed();
}

function trocarTela(id, btn) {
  document.querySelectorAll('.screen').forEach(function(s) { s.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
  if (btn && btn.classList) btn.classList.add('active');
  if (id !== 'screenFeed') document.querySelectorAll('#feedScroll video').forEach(function(v) { v.pause(); });
  else gerenciarReproducao();
  if (id === 'screenProfile') atualizarPerfilUI();
  if (id === 'screenInbox') renderInbox();
}

function curtirVideo(id) {
  var l = carregarDados('meva_likes', []);
  var i = l.indexOf(id);
  if (i === -1) l.push(id); else l.splice(i, 1);
  salvarDados('meva_likes', l);
  renderFeed();
}

function republicarVideo(id) {
  var r = carregarDados('meva_reposts', []);
  var i = r.indexOf(id);
  if (i === -1) { r.push(id); alert('Video republicado no seu perfil!'); }
  else { r.splice(i, 1); alert('Removido dos republicados.'); }
  salvarDados('meva_reposts', r);
  renderFeed();
}

function seguirAutor(autor) {
  var s = carregarDados('meva_seguindo', ['@universo.meva']);
  if (s.indexOf(autor) === -1) s.push(autor);
  salvarDados('meva_seguindo', s);
  alert('Voce agora segue ' + autor);
  renderFeed();
}

function pesquisarTudo() {
  var q = document.getElementById('searchBox').value.trim().toLowerCase();
  var box = document.getElementById('searchResults');
  if (!q) { box.innerHTML = ''; return; }
  var res = todosVideos().filter(function(v) {
    return v.desc.toLowerCase().includes(q) || v.autor.toLowerCase().includes(q) || v.topico.toLowerCase().includes(q);
  });
  box.innerHTML = res.length ? res.map(function(v) {
    return '<div class="card" style="cursor:pointer;" onclick="abrirVideoUnico(' + v.id + ')"><strong>' + v.autor + '</strong> - ' + v.views + '<div style="font-size:12px;color:var(--muted);">' + v.desc + '</div></div>';
  }).join('') : '<div class="card">Nenhum resultado.</div>';
}

function buscarTopico(t) { document.getElementById('searchBox').value = t; pesquisarTudo(); }

function abrirVideoUnico(id) {
  var v = todosVideos().filter(function(x) { return x.id === id; });
  trocarTela('screenFeed', document.getElementById('navFeed'));
  renderFeed(v);
}

function renderEfeitos() {
  var todos = efeitosLista.concat(carregarDados('meva_fx_custom', []));
  document.getElementById('effectsRow').innerHTML = todos.map(function(f, idx) {
    return '<button class="fx-chip' + (fxAtual.nome === f.nome ? ' active' : '') + '" onclick="aplicarFx(' + idx + ')">' + (f.icon ? f.icon + ' ' : '') + f.nome + '</button>';
  }).join('');
}

function aplicarFx(idx) {
  var todos = efeitosLista.concat(carregarDados('meva_fx_custom', []));
  fxAtual = todos[idx] || efeitosLista[0];
  document.getElementById('camPreview').style.filter = fxAtual.css || 'none';
  document.getElementById('fxOverlay').textContent = fxAtual.icon || '';
  document.getElementById('timerBadge').textContent = velocidadeAtual + 'x - ' + fxAtual.nome;
  renderEfeitos();
}

function ligarCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return alert('Use Galeria (Video).');
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
    .then(function(st) { document.getElementById('camPreview').srcObject = st; })
    .catch(function() { alert('Permita a camera ou escolha da Galeria.'); });
}

function alternarVelocidade() {
  velocidadeAtual = velocidadeAtual === 1 ? 2 : (velocidadeAtual === 2 ? 0.5 : 1);
  document.getElementById('timerBadge').textContent = velocidadeAtual + 'x - ' + fxAtual.nome;
}

function iniciarTimer() {
  var c = 3;
  var t = setInterval(function() {
    document.getElementById('timerBadge').textContent = 'Gravando em ' + c + 's...';
    c--;
    if (c < 0) { clearInterval(t); document.getElementById('timerBadge').textContent = 'Gravando!'; }
  }, 1000);
}

function carregarVideoGaleria(inp) {
  if (inp.files && inp.files[0]) {
    videoGaleriaUrl = URL.createObjectURL(inp.files[0]);
    var p = document.getElementById('camPreview');
    p.srcObject = null; p.src = videoGaleriaUrl; p.play();
  }
}

function publicarVideo() {
  var desc = document.getElementById('pubDesc').value.trim();
  if (!desc) return alert('Escreva uma descricao.');
  var proibidas = ['porno', 'xxx', 'nudez', 'sexo', '+18', 'nsfw'];
  for (var i = 0; i < proibidas.length; i++) {
    if (desc.toLowerCase().includes(proibidas[i])) return alert('Bloqueado: Conteudo +18 proibido na MEVA.');
  }
  var perfil = carregarDados('meva_perfil', { nome: 'Criador MEVA', handle: '@criador.meva', verif: false });
  var novo = {
    id: Date.now(),
    tipo: document.getElementById('pubLiveCheck').checked ? 'live' : 'paravoce',
    autor: perfil.handle,
    verif: perfil.verif,
    pais: 'Brasil',
    topico: document.getElementById('pubTopico').value,
    desc: desc,
    legenda: document.getElementById('pubLegenda').value.trim(),
    musica: document.getElementById('pubMusica').value.trim() || 'Som Original - MEVA',
    likes: 1,
    views: '1 visualizacao',
    url: videoGaleriaUrl || (cdn + 'ForBiggerBlazes.mp4')
  };
  var lista = carregarDados('meva_videos_user', []);
  lista.unshift(novo);
  salvarDados('meva_videos_user', lista);
  document.getElementById('pubDesc').value = '';
  alert('Publicado com sucesso na MEVA!');
  trocarTela('screenFeed', document.getElementById('navFeed'));
  renderFeed();
}
function abrirModal(tipo, extra) {
  var m = document.getElementById('globalModal');
  var b = document.getElementById('globalModalBody');
  m.style.display = 'flex';
  if (tipo === 'comentarios') {
    videoSelecionado = extra;
    var cs = carregarDados('meva_c_' + extra, ['Incrivel demais!', 'Conteudo top na MEVA!']);
    b.innerHTML = '<h3>Comentarios</h3><div style="margin:8px 0;">' + cs.join('<br>') + '</div><input id="inpCom" class="input" placeholder="Comentar..." /><button class="btn" onclick="salvarCom()">Enviar</button>';
  } else if (tipo === 'opcoes') {
    videoSelecionado = extra;
    b.innerHTML = '<h3>Seguranca e Denuncia</h3><button class="btn-sec" style="width:100%;margin:8px 0;" onclick="ocultarAutor(\'' + extra.autor + '\')">Ocultar este criador</button><select id="motDen" class="input"><option>Conteudo +18 (Proibido)</option><option>Violencia</option><option>Spam</option></select><input id="txtDen" class="input" placeholder="Relato para o MEVA Suporte..." /><button class="btn" style="width:100%;background:#ff1744;color:#fff;" onclick="enviarDenuncia()">Enviar Denuncia</button>';
  } else if (tipo === 'musica') {
    musicaSelecionada = extra;
    b.innerHTML = '<h3>' + extra + '</h3><button class="btn" style="width:100%;margin-top:8px;" onclick="usarMusica()">Usar essa musica</button>';
  } else if (tipo === 'editarPerfil') {
    var p = carregarDados('meva_perfil', { nome: 'Criador MEVA', handle: '@criador.meva', bio: '', link: '' });
    b.innerHTML = '<h3>Editar Perfil</h3><input id="eNome" class="input" value="' + p.nome + '" /><input id="eHandle" class="input" value="' + p.handle + '" /><input id="eBio" class="input" value="' + p.bio + '" /><input id="eLink" class="input" value="' + p.link + '" placeholder="Link ou Pix" /><button class="btn" style="width:100%;" onclick="salvarPerfil()">Salvar</button>';
  } else if (tipo === 'verificado') {
    b.innerHTML = '<h3>Selo Verificado MEVA</h3><p style="font-size:12px;margin:8px 0;">1. 1.000 seguidores e 10.000 views.<br>2. Perfil completo.<br>3. Minimo 5 videos originais.<br>4. Zero infracoes (+18 proibido).</p><button class="btn-sec" onclick="fecharModal()">Fechar</button>';
  } else if (tipo === 'criarEfeito') {
    b.innerHTML = '<h3>Criar Efeito</h3><input id="fxN" class="input" placeholder="Nome" /><input id="fxI" class="input" placeholder="Emoji" /><button class="btn" style="width:100%;" onclick="salvarFx()">Adicionar</button>';
  } else if (tipo === 'config') {
    var hist = carregarDados('meva_historico', []);
    var lks = carregarDados('meva_likes', []);
    b.innerHTML = '<h3>Configuracoes e LGPD</h3><div class="card"><button class="btn-sec" onclick="mudarTema(\'dark\')">Escuro</button> <button class="btn-sec" onclick="mudarTema(\'light\')">Claro</button></div><div class="card">Historico: ' + hist.length + ' • Curtidas: ' + lks.length + '</div><div class="card" style="font-size:11px;">LGPD & Marco Civil: Proibido +18 (praia/piscina normal permitido).<br><button class="btn-sec" style="margin-top:6px;color:#ff5252;" onclick="apagarConta()">Excluir Conta (LGPD)</button></div><div class="card"><input id="admP" type="password" class="input" placeholder="Senha Admin" /><button class="btn" onclick="verAdmin()">Painel Admin</button><div id="admBox" style="display:none;margin-top:8px;"></div></div><button class="btn-sec" style="width:100%;" onclick="abrirModal(\'login\')">Criar Conta / Login (E-mail e Idade)</button>';
  } else if (tipo === 'login') {
    b.innerHTML = '<h3>Conta MEVA (E-mail e Idade)</h3><input id="lgEmail" type="email" class="input" placeholder="E-mail" /><input id="lgNasc" type="date" class="input" /><label style="font-size:11px;display:block;margin-bottom:8px;"><input id="lgOk" type="checkbox" /> Aceito Termos/LGPD (Proibido +18)</label><button class="btn" style="width:100%;margin-bottom:6px;" onclick="gerarCod()">Enviar Codigo</button><input id="lgCod" class="input" placeholder="Codigo" /><button class="btn" style="width:100%;background:#00e676;" onclick="validarCod()">Confirmar</button>';
  }
}

function fecharModal() { document.getElementById('globalModal').style.display = 'none'; }
function abrirComentarios(id) { abrirModal('comentarios', id); }
function salvarCom() { var t = document.getElementById('inpCom').value.trim(); if (!t) return; var cs = carregarDados('meva_c_' + videoSelecionado, ['Incrivel!']); cs.push(t); salvarDados('meva_c_' + videoSelecionado, cs); abrirComentarios(videoSelecionado); }
function abrirOpcoes(id, autor) { abrirModal('opcoes', { id: id, autor: autor }); }
function ocultarAutor(autor) { var o = carregarDados('meva_ocultos', []); o.push(autor); salvarDados('meva_ocultos', o); fecharModal(); renderFeed(); }
function enviarDenuncia() {
  var ds = carregarDados('meva_denuncias', []); var prot = Math.floor(1000 + Math.random() * 9000);
  ds.unshift({ prot: prot, motivo: document.getElementById('motDen').value, relato: document.getElementById('txtDen').value });
  salvarDados('meva_denuncias', ds);
  var inbox = carregarDados('meva_inbox', []); inbox.unshift('Bot MEVA Suporte: Denuncia #' + prot + ' em analise.'); salvarDados('meva_inbox', inbox);
  fecharModal(); alert('Denuncia #' + prot + ' enviada!');
}
function abrirMusica(m) { abrirModal('musica', m); }
function usarMusica() { fecharModal(); trocarTela('screenCreate'); document.getElementById('pubMusica').value = musicaSelecionada; }
function salvarPerfil() {
  var p = carregarDados('meva_perfil', {});
  p.nome = document.getElementById('eNome').value || 'Criador MEVA';
  p.handle = document.getElementById('eHandle').value || '@criador.meva';
  p.bio = document.getElementById('eBio').value || '';
  p.link = document.getElementById('eLink').value || '';
  salvarDados('meva_perfil', p); fecharModal(); atualizarPerfilUI();
}
function atualizarPerfilUI() {
  var p = carregarDados('meva_perfil', { nome: 'Criador MEVA', handle: '@criador.meva', bio: 'Bem-vindo a MEVA!', link: '', verif: false });
  document.getElementById('profName').firstChild.textContent = p.nome + ' ';
  document.getElementById('profHandle').textContent = p.handle;
  document.getElementById('profBio').textContent = p.bio;
  var lk = document.getElementById('profLink'); lk.textContent = p.link; lk.href = p.link || '#';
  document.getElementById('profVerif').style.display = p.verif ? 'inline-block' : 'none';
  var meus = subAbaPerfil === 'videos' ? carregarDados('meva_videos_user', []) : todosVideos().filter(function(v) { return carregarDados('meva_reposts', []).indexOf(v.id) !== -1; });
  document.getElementById('profileVideosGrid').innerHTML = meus.map(function(v) { return '<div class="grid-thumb" onclick="abrirVideoUnico(' + v.id + ')"><video src="' + v.url + '" muted></video><div class="grid-views">' + v.views + '</div></div>'; }).join('');
}
function mudarSubPerfil(s) { subAbaPerfil = s; atualizarPerfilUI(); }
function salvarFx() { var c = carregarDados('meva_fx_custom', []); c.push({ nome: document.getElementById('fxN').value || 'Novo', css: 'saturate(1.4)', icon: document.getElementById('fxI').value || '*' }); salvarDados('meva_fx_custom', c); fecharModal(); renderEfeitos(); }
function mudarTema(t) { document.body.className = t === 'light' ? 'light-theme' : ''; }
function postarStory() { alert('Story publicado por 24h!'); }
function verOuPostarStory() { alert('Visualizando Stories!'); }
function compartilharApp() { if (navigator.share) navigator.share({ title: 'MEVA', url: location.href }); else { navigator.clipboard.writeText(location.href); alert('Link copiado!'); } }
function renderInbox() { var l = carregarDados('meva_inbox', ['Bem-vindo a MEVA!']); document.getElementById('inboxList').innerHTML = l.map(function(x) { return '<div class="card" style="padding:8px;">' + x + '</div>'; }).join(''); }
function enviarDM() { var u = document.getElementById('dmUser').value.trim(); var t = document.getElementById('dmText').value.trim(); if (!u || !t) return; var l = carregarDados('meva_inbox', []); l.unshift('Para ' + u + ': ' + t); salvarDados('meva_inbox', l); document.getElementById('dmText').value = ''; renderInbox(); }
var codGerado = '';
function gerarCod() { if (!document.getElementById('lgEmail').value.includes('@') || !document.getElementById('lgNasc').value || !document.getElementById('lgOk').checked) return alert('Preencha e-mail, idade e aceite os termos.'); codGerado = String(Math.floor(100000 + Math.random() * 900000)); alert('Codigo enviado: ' + codGerado); }
function validarCod() { if (document.getElementById('lgCod').value !== codGerado || !codGerado) return alert('Codigo invalido.'); alert('Conta verificada!'); fecharModal(); }
function verAdmin() {
  if (document.getElementById('admP').value !== 'meva2026') return alert('Senha incorreta.');
  var ds = carregarDados('meva_denuncias', []);
  document.getElementById('admBox').style.display = 'block';
  document.getElementById('admBox').innerHTML = 'Denuncias (' + ds.length + ')<br><button class="btn" style="margin-top:6px;" onclick="darSelo()">Ativar Meu Selo Verificado</button>';
}
function darSelo() { var p = carregarDados('meva_perfil', { nome: 'Criador MEVA', handle: '@criador.meva', bio: '', link: '' }); p.verif = true; salvarDados('meva_perfil', p); alert('Selo Verificado ativado!'); atualizarPerfilUI(); }
function apagarConta() { localStorage.clear(); alert('Dados apagados (LGPD).'); location.reload(); }

renderFeed();
renderEfeitos();
