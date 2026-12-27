package com.meva.app

import android.Manifest
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.widget.VideoView
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.foundation.shape.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import androidx.compose.ui.viewinterop.AndroidView

data class CommentItem(val id: Int, val author: String, val text: String, val replyTo: String? = null, val likes: Int = 0, val isLiked: Boolean = false)
data class VideoPost(val id: Int, val author: String, val verified: Boolean, val isLive: Boolean, val topic: String, val desc: String, val music: String, val views: String, val likes: Int, val url: String)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MevaApp() }
    }
}
@Composable
fun MevaApp() {
    val cdn = "https://commondatastorage.googleapis." + "com/gtv-videos-bucket/sample/"
    var acceptedTerms by remember { mutableStateOf(false) }
    var emailInput by remember { mutableStateOf("") }
    var birthInput by remember { mutableStateOf("") }
    var codeSent by remember { mutableStateOf("") }
    var codeInput by remember { mutableStateOf("") }
    var isLoggedIn by remember { mutableStateOf(false) }

    val notifLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { }
    LaunchedEffect(Unit) { if (Build.VERSION.SDK_INT >= 33) notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) }

    var tab by remember { mutableIntStateOf(0) }
    var feedFilter by remember { mutableStateOf("Para Voce") }
    var darkTheme by remember { mutableStateOf(true) }
    var userName by remember { mutableStateOf("Criador MEVA") }
    var userHandle by remember { mutableStateOf("@criador.meva") }
    var userVerified by remember { mutableStateOf(false) }

    val following = remember { mutableStateListOf("@luana.danca", "@comedia.mundo") }
    val likedVideos = remember { mutableStateListOf<Int>() }
    val savedVideos = remember { mutableStateListOf<Int>() }
    val hiddenAuthors = remember { mutableStateListOf<String>() }
    val reports = remember { mutableStateListOf<String>() }
    val inbox = remember { mutableStateListOf("Bem-vindo a MEVA! Sua conta esta protegida pela LGPD.") }

    val videos = remember {
        mutableStateListOf(
            VideoPost(1, "@luana.danca", true, false, "Danca", "POV: a musica toca e voce so vai #dance #meva", "som original - luana.danca", "128,4 mil", 12840, cdn + "ForBiggerFun.mp4"),
            VideoPost(2, "@comedia.mundo", true, false, "Comedia", "Quando voce tenta acordar cedo no domingo #comedia", "som comedia - meva", "312,9 mil", 31290, cdn + "ForBiggerBlazes.mp4"),
            VideoPost(3, "@tokyo.live", true, true, "Games", "AO VIVO: Acao e tecnologia em tempo real #live", "Tokyo Night Beat", "89,3 mil", 8930, cdn + "ForBiggerEscapes.mp4"),
            VideoPost(4, "@esportes.pro", false, false, "Esportes", "Velocidade maxima na pista #esportes", "Cyber Synth - MEVA", "245,1 mil", 24510, cdn + "ForBiggerJoyrides.mp4")
        )
    }
    val commentsMap = remember { mutableStateMapOf(1 to mutableStateListOf(CommentItem(1, "@ana.clara", "Incrivel demais!", null, 42, false))) }
    var selectedCreator by remember { mutableStateOf<String?>(null) }
    var commentVidId by remember { mutableStateOf<Int?>(null) }
    var replyTo by remember { mutableStateOf<String?>(null) }
    var commentTxt by remember { mutableStateOf("") }
    var reportVid by remember { mutableStateOf<VideoPost?>(null) }
    var reportTxt by remember { mutableStateOf("") }
    var query by remember { mutableStateOf("") }
    var showAdmin by remember { mutableStateOf(false) }
    var adminPass by remember { mutableStateOf("") }
    var adminOk by remember { mutableStateOf(false) }

    val bg = if (darkTheme) Color.Black else Color(0xFFF8FAFC)
    val card = if (darkTheme) Color(0xFF121214) else Color.White
    val txt = if (darkTheme) Color.White else Color.Black

    if (!isLoggedIn) {
        Column(Modifier.fillMaxSize().background(Color.Black).padding(24.dp), verticalArrangement = Arrangement.Center) {
            Text("MEVA", color = Color(0xFF00E5FF), fontSize = 32.sp, fontWeight = FontWeight.Black)
            Text("Aceite os termos e confirme seu e-mail e idade.", color = Color.Gray, fontSize = 13.sp)
            OutlinedTextField(emailInput, { emailInput = it }, label = { Text("E-mail") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(birthInput, { birthInput = it }, label = { Text("Nascimento (DD/MM/AAAA)") }, modifier = Modifier.fillMaxWidth())
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(acceptedTerms, { acceptedTerms = it })
                Text("Aceito Termos e LGPD (Proibido +18).", color = Color.White, fontSize = 12.sp)
            }
            Button({ if (emailInput.contains("@") && birthInput.isNotBlank() && acceptedTerms) codeSent = "482910" }, Modifier.fillMaxWidth()) { Text("Enviar Codigo") }
            if (codeSent.isNotEmpty()) {
                Text("Codigo: $codeSent", color = Color(0xFF00E676))
                OutlinedTextField(codeInput, { codeInput = it }, label = { Text("Digite o codigo") }, modifier = Modifier.fillMaxWidth())
                Button({ if (codeInput == codeSent) isLoggedIn = true }, Modifier.fillMaxWidth()) { Text("Entrar na MEVA") }
            }
            TextButton({ isLoggedIn = true }, Modifier.fillMaxWidth()) { Text("Explorar primeiro", color = Color.Gray) }
        }
        return
    }

    Scaffold(containerColor = bg, bottomBar = {
        NavigationBar(containerColor = bg) {
            listOf(Triple("Inicio", Icons.Rounded.Home, 0), Triple("Pesquisar", Icons.Rounded.Search, 1), Triple("Criar", Icons.Rounded.Add, 2), Triple("Caixa", Icons.Outlined.ChatBubbleOutline, 3), Triple("Perfil", Icons.Outlined.Person, 4)).forEach { (lbl, ic, i) ->
                NavigationBarItem(selected = tab == i, onClick = { selectedCreator = null; tab = i }, icon = { Icon(ic, lbl, tint = if (tab == i) txt else Color.Gray) }, label = { Text(lbl, fontSize = 10.sp) })
            }
        }
    }) { pad ->
        Box(Modifier.fillMaxSize().padding(pad)) {
            if (selectedCreator != null) {
                val c = selectedCreator!!
                val seg = following.contains(c)
                Column(Modifier.fillMaxSize().padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        IconButton({ selectedCreator = null }) { Icon(Icons.Rounded.ArrowBack, "Voltar", tint = txt) }
                        Text(c, color = txt, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    }
                    Button({ if (seg) following.remove(c) else following.add(c) }, Modifier.fillMaxWidth()) { Text(if (seg) "Seguindo" else "Seguir") }
                }
            } else when (tab) {
                0 -> {
                    val list = videos.filter { !hiddenAuthors.contains(it.author) && (feedFilter == "Para Voce" || (feedFilter == "Seguindo" && following.contains(it.author)) || (feedFilter == "Ao Vivo" && it.isLive)) }
                    LazyColumn(Modifier.fillMaxSize()) {
                        items(list, key = { it.id }) { v ->
                            Box(Modifier.fillParentMaxHeight().fillMaxWidth().background(Color.Black)) {
                                AndroidView(factory = { ctx -> VideoView(ctx).apply { setVideoURI(Uri.parse(v.url)); setOnPreparedListener { it.isLooping = true; start() } } }, modifier = Modifier.fillMaxSize())
                                Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.Center) {
                                    listOf("Seguindo", "Para Voce", "Ao Vivo").forEach { t -> Text(t, color = if (feedFilter == t) Color.White else Color.Gray, fontWeight = FontWeight.Bold, modifier = Modifier.padding(8.dp).clickable { feedFilter = t }) }
                                }
                                Column(Modifier.align(Alignment.BottomEnd).padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(Modifier.size(44.dp).clip(CircleShape).background(Color.DarkGray).clickable { selectedCreator = v.author }, contentAlignment = Alignment.Center) { Text(v.author.drop(1).take(1).uppercase(), color = Color.White) }
                                    val lk = likedVideos.contains(v.id)
                                    IconButton({ if (lk) likedVideos.remove(v.id) else likedVideos.add(v.id) }) { Icon(if (lk) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder, "Curtir", tint = if (lk) Color(0xFFFE2C55) else Color.White) }
                                    Text("${v.likes + if (lk) 1 else 0}", color = Color.White, fontSize = 11.sp)
                                    IconButton({ commentVidId = v.id }) { Icon(Icons.Rounded.ChatBubble, "Comentarios", tint = Color.White) }
                                    val sv = savedVideos.contains(v.id)
                                    IconButton({ if (sv) savedVideos.remove(v.id) else savedVideos.add(v.id) }) { Icon(if (sv) Icons.Rounded.Bookmark else Icons.Outlined.BookmarkBorder, "Salvar", tint = Color.White) }
                                    IconButton({ reportVid = v }) { Icon(Icons.Outlined.Flag, "Denunciar", tint = Color.White) }
                                }
                                Column(Modifier.align(Alignment.BottomStart).padding(start = 14.dp, end = 72.dp, bottom = 16.dp)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(v.author, color = Color.White, fontWeight = FontWeight.Bold, modifier = Modifier.clickable { selectedCreator = v.author })
                                        if (v.verified) Icon(Icons.Rounded.Verified, "Verificado", tint = Color(0xFF00E5FF), modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(8.dp))
                                        val isSeg = following.contains(v.author)
                                        OutlinedButton({ if (isSeg) following.remove(v.author) else following.add(v.author) }, modifier = Modifier.height(26.dp), contentPadding = PaddingValues(horizontal = 8.dp)) { Text(if (isSeg) "Seguindo" else "Seguir", color = Color.White, fontSize = 11.sp) }
                                    }
                                    Text(v.desc, color = Color.White, fontSize = 13.sp)
                                    Text(v.music, color = Color.LightGray, fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
                1 -> Column(Modifier.fillMaxSize().padding(14.dp)) {
                    OutlinedTextField(query, { query = it }, placeholder = { Text("Pesquisar videos ou @pessoas") }, leadingIcon = { Icon(Icons.Rounded.Search, "Buscar") }, modifier = Modifier.fillMaxWidth())
                    Spacer(Modifier.height(10.dp))
                    Text("Topicos", color = txt, fontWeight = FontWeight.Bold)
                    listOf("Musica", "Danca", "Comedia", "Esportes", "Culinaria", "Games").forEach { tp ->
                        Card(colors = CardDefaults.cardColors(containerColor = card), modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp).clickable { query = tp }) { Text(tp, color = txt, modifier = Modifier.padding(12.dp)) }
                    }
                }
                2 -> {
                    var desc by remember { mutableStateOf("") }
                    Column(Modifier.fillMaxSize().padding(14.dp)) {
                        Text("Criar na MEVA", color = txt, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                        OutlinedTextField(desc, { desc = it }, label = { Text("Descricao do video") }, modifier = Modifier.fillMaxWidth())
                        Button({ if (desc.isNotBlank() && !desc.contains("+18", true)) { videos.add(0, VideoPost(videos.size + 10, userHandle, userVerified, false, "Geral", desc, "Som Original - MEVA", "1 view", 1, cdn + "ForBiggerFun.mp4")); tab = 0 } }, Modifier.fillMaxWidth()) { Text("Publicar Agora") }
                    }
                }
                3 -> Column(Modifier.fillMaxSize().padding(14.dp)) {
                    Text("Caixa de Entrada", color = txt, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    inbox.forEach { m -> Card(colors = CardDefaults.cardColors(containerColor = card), modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)) { Text(m, color = txt, modifier = Modifier.padding(12.dp)) } }
                }
                4 -> Column(Modifier.fillMaxSize().padding(14.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(userHandle, color = txt, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    }
                    Text(userName, color = txt, fontWeight = FontWeight.Bold)
                    Text("${following.size} Seguindo • 1.248 Seguidores • ${likedVideos.size + 327} Curtidas", color = Color.Gray, fontSize = 12.sp)
                    Spacer(Modifier.height(10.dp))
                    Button({ darkTheme = !darkTheme }) { Text(if (darkTheme) "Mudar para Tema Claro" else "Mudar para Tema Escuro") }
                }
            }
        }
    }

    if (commentVidId != null) {
        val list = commentsMap.getOrPut(commentVidId!!) { mutableStateListOf() }
        AlertDialog(onDismissRequest = { commentVidId = null; replyTo = null }, title = { Text("Comentarios (${list.size})") }, text = {
            Column {
                list.forEachIndexed { i, c ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(Modifier.weight(1f)) {
                            Text(c.author + (if (c.replyTo != null) " -> ${c.replyTo}" else ""), fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            Text(c.text, fontSize = 13.sp)
                            Text("Responder", color = Color(0xFF00E5FF), fontSize = 11.sp, modifier = Modifier.clickable { replyTo = c.author })
                        }
                        IconButton({ list[i] = c.copy(isLiked = !c.isLiked, likes = c.likes + if (c.isLiked) -1 else 1) }) { Icon(Icons.Rounded.Favorite, "Curtir", tint = if (c.isLiked) Color.Red else Color.Gray) }
                    }
                }
                OutlinedTextField(commentTxt, { commentTxt = it }, placeholder = { Text("Comentar...") })
            }
        }, confirmButton = { Button({ if (commentTxt.isNotBlank()) { list.add(CommentItem(list.size + 1, userHandle, commentTxt, replyTo)); commentTxt = ""; replyTo = null } }) { Text("Enviar") } })
    }

    if (reportVid != null) {
        AlertDialog(onDismissRequest = { reportVid = null }, title = { Text("Denunciar / Ocultar") }, text = {
            Column {
                TextButton({ hiddenAuthors.add(reportVid!!.author); reportVid = null }) { Text("Ocultar ${reportVid!!.author}") }
                OutlinedTextField(reportTxt, { reportTxt = it }, placeholder = { Text("Motivo (Proibido +18)") })
            }
        }, confirmButton = { Button({ reports.add("${reportVid!!.author}: $reportTxt"); inbox.add(0, "Bot MEVA Suporte: Denuncia recebida."); reportTxt = ""; reportVid = null }) { Text("Enviar") } })
    }

    if (showAdmin) {
        AlertDialog(onDismissRequest = { showAdmin = false }, title = { Text("Painel Admin") }, text = {
            Column {
                if (!adminOk) OutlinedTextField(adminPass, { adminPass = it }, label = { Text("Senha") })
                else { Text("Denuncias: ${reports.size}"); Button({ userVerified = true }) { Text("Ativar Selo Verificado") } }
            }
        }, confirmButton = { Button({ if (adminPass == "meva2026") adminOk = true else showAdmin = false }) { Text("OK") } })
    }
}
