package com.kira.fahim

import android.graphics.Bitmap
import android.graphics.Matrix
import android.graphics.BitmapFactory
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
import android.util.Log
import android.view.View
import android.view.ViewTreeObserver
import android.widget.Button
import android.widget.EditText
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.arm.aichat.AiChat
import com.arm.aichat.InferenceEngine
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.google.android.material.floatingactionbutton.FloatingActionButton
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.onCompletion
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID

class MainActivity : AppCompatActivity() {

    // Views
    private lateinit var statusTv: TextView
    private lateinit var downloadBtn: Button
    private lateinit var pickBtn: Button
    private lateinit var messagesRv: RecyclerView
    private lateinit var userInputEt: EditText
    private lateinit var userActionFab: FloatingActionButton
    private lateinit var chatBg: ImageView
    private lateinit var chatScrim: View
    private lateinit var micBtn: ImageButton
    private lateinit var splashImage: ImageView
    private lateinit var nameGate: View
    private lateinit var nameInput: EditText
    private lateinit var nameContinue: Button

    // Inference engine (llama.cpp through the :lib module)
    private lateinit var engine: InferenceEngine
    private var generationJob: Job? = null
    private var setupJob: Job? = null

    // Conversation state
    private var isModelReady = false
    private val messages = mutableListOf<Message>()
    private val lastAssistantMsg = StringBuilder()
    private val messageAdapter = MessageAdapter(messages)

    private val prefs by lazy { getSharedPreferences(PREFS_NAME, MODE_PRIVATE) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_main)
        onBackPressedDispatcher.addCallback { Log.w(TAG, "Ignore back press for simplicity") }

        statusTv = findViewById(R.id.status)
        downloadBtn = findViewById(R.id.download_btn)
        pickBtn = findViewById(R.id.pick_btn)
        messagesRv = findViewById(R.id.messages)
        messagesRv.layoutManager = LinearLayoutManager(this).apply { stackFromEnd = true }
        messagesRv.adapter = messageAdapter
        userInputEt = findViewById(R.id.user_input)
        userActionFab = findViewById(R.id.fab)
        chatBg = findViewById(R.id.chat_bg)
        chatScrim = findViewById(R.id.chat_scrim)
        micBtn = findViewById(R.id.mic_btn)
        splashImage = findViewById(R.id.splash_image)
        nameGate = findViewById(R.id.name_gate)
        nameInput = findViewById(R.id.name_input)
        nameContinue = findViewById(R.id.name_continue)

        setupSplash()
        setupNameGate()

        findViewById<View>(R.id.wallpaper_btn).setOnClickListener { openWallpaperSheet() }
        micBtn.setOnClickListener {
            Toast.makeText(this, getString(R.string.mic_todo), Toast.LENGTH_SHORT).show()
        }

        userActionFab.setOnClickListener {
            if (isModelReady) {
                handleUserInput()
            } else {
                startDownload()
            }
        }
        downloadBtn.setOnClickListener { startDownload() }
        pickBtn.setOnClickListener { getContent.launch(arrayOf("*/*")) }

        restoreWallpaper()

        setupJob = lifecycleScope.launch {
            engine = withContext(Dispatchers.Default) { AiChat.getInferenceEngine(applicationContext) }
            val existing = File(ensureModelsDirectory(), MODEL_FILE)
            if (existing.exists() && existing.length() > MIN_MODEL_BYTES) {
                loadModel(existing)
            } else {
                showSetupNeeded()
            }
        }
    }

    private val getContent = registerForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        uri?.let { handleSelectedModel(it) }
    }

    private val pickWallpaper = registerForActivityResult(
        ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        uri?.let { importWallpaper(it) }
    }

    private fun showSetupNeeded() {
        isModelReady = false
        statusTv.visibility = View.VISIBLE
        statusTv.text = getString(R.string.status_need_model)
        downloadBtn.visibility = View.VISIBLE
        pickBtn.visibility = View.VISIBLE
        downloadBtn.isEnabled = true
        pickBtn.isEnabled = true
        userInputEt.isEnabled = false
        userInputEt.hint = getString(R.string.hint_setup)
    }

    private fun startDownload() {
        if (setupJob?.isActive == true) return
        setupJob = lifecycleScope.launch {
            if (!::engine.isInitialized) {
                engine = withContext(Dispatchers.Default) { AiChat.getInferenceEngine(applicationContext) }
            }
            statusTv.visibility = View.VISIBLE
            downloadBtn.isEnabled = false
            pickBtn.isEnabled = false
            statusTv.text = getString(R.string.status_downloading, 0)

            val file = downloadModel { pct ->
                statusTv.text = getString(R.string.status_downloading, pct)
            }
            if (file != null) {
                loadModel(file)
            } else {
                statusTv.text = getString(R.string.status_download_failed)
                downloadBtn.isEnabled = true
                pickBtn.isEnabled = true
            }
        }
    }

    /**
     * Download the GGUF model once into the app's private storage.
     */
    private suspend fun downloadModel(onProgress: suspend (Int) -> Unit): File? =
        withContext(Dispatchers.IO) {
            val dir = ensureModelsDirectory()
            val target = File(dir, MODEL_FILE)
            val tmp = File(dir, "$MODEL_FILE.part")
            try {
                val conn = (URL(MODEL_URL).openConnection() as HttpURLConnection).apply {
                    instanceFollowRedirects = true
                    connectTimeout = 30_000
                    readTimeout = 60_000
                    setRequestProperty("User-Agent", "FahimApp/0.1")
                }
                try {
                    val code = conn.responseCode
                    if (code !in 200..299) {
                        Log.e(TAG, "Model download returned HTTP $code")
                        return@withContext null
                    }
                    val total = conn.contentLengthLong
                    conn.inputStream.use { input ->
                        FileOutputStream(tmp).use { out ->
                            val buf = ByteArray(64 * 1024)
                            var done = 0L
                            var lastPct = -1
                            while (true) {
                                val read = input.read(buf)
                                if (read <= 0) break
                                out.write(buf, 0, read)
                                done += read
                                if (total > 0) {
                                    val pct = ((done * 100) / total).toInt()
                                    if (pct != lastPct) {
                                        lastPct = pct
                                        withContext(Dispatchers.Main) { onProgress(pct) }
                                    }
                                }
                            }
                        }
                    }
                } finally {
                    conn.disconnect()
                }
                if (!tmp.renameTo(target)) {
                    tmp.copyTo(target, overwrite = true)
                    tmp.delete()
                }
                target
            } catch (t: Throwable) {
                Log.e(TAG, "Model download failed", t)
                tmp.delete()
                null
            }
        }

    /**
     * Import a GGUF the user already has on the phone.
     */
    private fun handleSelectedModel(uri: Uri) {
        if (setupJob?.isActive == true) return
        setupJob = lifecycleScope.launch {
            if (!::engine.isInitialized) {
                engine = withContext(Dispatchers.Default) { AiChat.getInferenceEngine(applicationContext) }
            }
            statusTv.visibility = View.VISIBLE
            statusTv.text = getString(R.string.status_copying)
            downloadBtn.isEnabled = false
            pickBtn.isEnabled = false

            val file = withContext(Dispatchers.IO) {
                try {
                    val target = File(ensureModelsDirectory(), MODEL_FILE)
                    contentResolver.openInputStream(uri)?.use { input ->
                        FileOutputStream(target).use { out -> input.copyTo(out) }
                    }
                    target
                } catch (t: Throwable) {
                    Log.e(TAG, "Copy of selected GGUF failed", t)
                    null
                }
            }
            if (file != null && file.length() > MIN_MODEL_BYTES) {
                loadModel(file)
            } else {
                statusTv.text = getString(R.string.status_download_failed)
                downloadBtn.isEnabled = true
                pickBtn.isEnabled = true
            }
        }
    }

    private suspend fun loadModel(file: File) {
        statusTv.visibility = View.VISIBLE
        statusTv.text = getString(R.string.status_loading)
        downloadBtn.isEnabled = false
        pickBtn.isEnabled = false
        try {
            withContext(Dispatchers.IO) {
                engine.loadModel(file.path)
                engine.setSystemPrompt(systemPromptFor(userName()))
            }
            onModelReady()
        } catch (t: Throwable) {
            Log.e(TAG, "Loading the model failed", t)
            statusTv.text = getString(R.string.status_load_failed, t.message ?: t.javaClass.simpleName)
            downloadBtn.isEnabled = true
            pickBtn.isEnabled = true
        }
    }

    private fun onModelReady() {
        isModelReady = true
        statusTv.visibility = View.GONE
        downloadBtn.visibility = View.GONE
        pickBtn.visibility = View.GONE
        userInputEt.isEnabled = true
        userInputEt.hint = getString(R.string.hint_type)
        if (messages.isEmpty()) {
            val name = userName()
            val hello = if (name == null) {
                getString(R.string.fahim_hello_plain)
            } else {
                getString(R.string.fahim_hello, name)
            }
            messages.add(Message(UUID.randomUUID().toString(), hello, false))
            messageAdapter.notifyItemInserted(messages.size - 1)
        }
    }

    private fun handleUserInput() {
        val userMsg = userInputEt.text.toString().trim()
        if (userMsg.isEmpty()) {
            Toast.makeText(this, getString(R.string.empty_input), Toast.LENGTH_SHORT).show()
            return
        }
        userInputEt.text = null
        userInputEt.isEnabled = false
        userActionFab.isEnabled = false

        messages.add(Message(UUID.randomUUID().toString(), userMsg, true))
        lastAssistantMsg.clear()
        messages.add(Message(UUID.randomUUID().toString(), "", false))
        messageAdapter.notifyItemRangeInserted(messages.size - 2, 2)
        messagesRv.scrollToPosition(messages.size - 1)

        generationJob = lifecycleScope.launch(Dispatchers.Default) {
            engine.sendUserPrompt(userMsg)
                .onCompletion {
                    withContext(Dispatchers.Main) {
                        userInputEt.isEnabled = true
                        userActionFab.isEnabled = true
                    }
                }.collect { token ->
                    withContext(Dispatchers.Main) {
                        val messageCount = messages.size
                        if (messageCount > 0 && !messages[messageCount - 1].isUser) {
                            messages.removeAt(messageCount - 1)
                            messages.add(
                                Message(
                                    UUID.randomUUID().toString(),
                                    lastAssistantMsg.append(token).toString(),
                                    false
                                )
                            )
                            messageAdapter.notifyItemChanged(messages.size - 1)
                            messagesRv.scrollToPosition(messages.size - 1)
                        }
                    }
                }
        }
    }

    // ------------------------------------------------------------ launch screen

    private fun setupSplash() {
        val shownAt = SystemClock.uptimeMillis()
        // Cover the screen without stretching, anchored to the bottom, so the gold
        // line at the foot of the art is never cropped. Only empty sky is lost.
        splashImage.addOnLayoutChangeListener { v, l, t, r, b, _, _, _, _ ->
            val view = v as ImageView
            val d = view.drawable ?: return@addOnLayoutChangeListener
            val vw = (r - l).toFloat()
            val vh = (b - t).toFloat()
            if (vw <= 0f || vh <= 0f || d.intrinsicWidth <= 0 || d.intrinsicHeight <= 0) {
                return@addOnLayoutChangeListener
            }
            val scale = maxOf(vw / d.intrinsicWidth, vh / d.intrinsicHeight)
            val dx = (vw - d.intrinsicWidth * scale) / 2f
            val dy = vh - d.intrinsicHeight * scale
            view.imageMatrix = Matrix().apply {
                setScale(scale, scale)
                postTranslate(dx, dy)
            }
        }
        splashImage.viewTreeObserver.addOnPreDrawListener(object : ViewTreeObserver.OnPreDrawListener {
            override fun onPreDraw(): Boolean {
                splashImage.viewTreeObserver.removeOnPreDrawListener(this)
                val elapsed = SystemClock.uptimeMillis() - shownAt
                splashImage.postDelayed({ hideSplash() }, maxOf(0L, MIN_SPLASH_MS - elapsed))
                return true
            }
        })
    }

    private fun hideSplash() {
        if (splashImage.visibility != View.VISIBLE) return
        splashImage.animate().alpha(0f).setDuration(220).withEndAction {
            splashImage.visibility = View.GONE
            if (nameGate.visibility == View.VISIBLE) nameInput.requestFocus()
        }.start()
    }

    // ------------------------------------------------------------- first run name

    private fun setupNameGate() {
        if (userName() != null) {
            nameGate.visibility = View.GONE
            return
        }
        nameGate.visibility = View.VISIBLE
        nameContinue.setOnClickListener {
            val entered = nameInput.text.toString().trim()
            if (entered.isEmpty()) {
                Toast.makeText(this, getString(R.string.name_empty), Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            prefs.edit().putString(KEY_USER_NAME, entered).apply()
            hideNameGate()
            applyUserName(entered)
        }
    }

    private fun hideNameGate() {
        nameGate.animate().alpha(0f).setDuration(200).withEndAction {
            nameGate.visibility = View.GONE
            nameGate.alpha = 1f
        }.start()
    }

    private fun userName(): String? =
        prefs.getString(KEY_USER_NAME, null)?.trim()?.takeIf { it.isNotEmpty() }

    private fun applyUserName(name: String) {
        if (messages.size == 1 && !messages[0].isUser) {
            messages[0] = Message(messages[0].id, getString(R.string.fahim_hello, name), false)
            messageAdapter.notifyItemChanged(0)
        }
        if (isModelReady && ::engine.isInitialized) {
            lifecycleScope.launch(Dispatchers.Default) {
                runCatching { engine.setSystemPrompt(systemPromptFor(name)) }
            }
        }
    }

    // ---------------------------------------------------------------- wallpaper

    private fun openWallpaperSheet() {
        val labels = arrayOf(getString(R.string.wallpaper_none), getString(R.string.wallpaper_from_phone))
        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.wallpaper_title)
            .setItems(labels) { _, which ->
                if (which == 0) {
                    clearChatWallpaper()
                } else {
                    pickWallpaper.launch(
                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                    )
                }
            }
            .show()
    }

    private fun clearChatWallpaper() {
        prefs.edit().putString(KEY_WALLPAPER, "none").apply()
        chatBg.setImageDrawable(null)
        chatBg.visibility = View.GONE
        chatScrim.visibility = View.GONE
    }

    private fun showWallpaperBitmap(bmp: Bitmap) {
        chatBg.setImageBitmap(bmp)
        chatBg.visibility = View.VISIBLE
        val lum = averageLuminance(bmp)
        chatScrim.alpha = (0.80f - (lum / 255f) * 0.35f).coerceIn(0.45f, 0.80f)
        chatScrim.visibility = View.VISIBLE
    }

    private fun importWallpaper(uri: Uri) {
        lifecycleScope.launch {
            statusTv.visibility = View.VISIBLE
            statusTv.text = getString(R.string.status_copying)
            val saved = withContext(Dispatchers.IO) {
                val dir = File(filesDir, DIRECTORY_WALLPAPERS).apply { mkdirs() }
                val out = File(dir, "wallpaper.jpg")
                val ok = runCatching {
                    contentResolver.openInputStream(uri)?.use { input ->
                        val src = BitmapFactory.decodeStream(input)
                        if (src == null) {
                            false
                        } else {
                            val scale = minOf(1f, MAX_WALLPAPER_WIDTH / src.width.toFloat())
                            val scaled = Bitmap.createScaledBitmap(
                                src,
                                (src.width * scale).toInt().coerceAtLeast(1),
                                (src.height * scale).toInt().coerceAtLeast(1),
                                true
                            )
                            FileOutputStream(out).use {
                                scaled.compress(Bitmap.CompressFormat.JPEG, 85, it)
                            }
                            if (scaled !== src) scaled.recycle()
                            src.recycle()
                            true
                        }
                    } ?: false
                }.getOrDefault(false)
                if (ok) out else null
            }
            if (saved == null) {
                statusTv.text = getString(R.string.status_need_model)
                Toast.makeText(this@MainActivity, getString(R.string.wallpaper_error), Toast.LENGTH_SHORT).show()
                if (isModelReady) statusTv.visibility = View.GONE
                return@launch
            }
            prefs.edit().putString(KEY_WALLPAPER, "file:${saved.path}").apply()
            BitmapFactory.decodeFile(saved.path)?.let { showWallpaperBitmap(it) }
            if (isModelReady) {
                statusTv.visibility = View.GONE
            } else {
                statusTv.text = getString(R.string.status_need_model)
            }
        }
    }

    private fun restoreWallpaper() {
        val value = prefs.getString(KEY_WALLPAPER, "none") ?: "none"
        if (!value.startsWith("file:")) return
        val file = File(value.removePrefix("file:"))
        if (file.exists()) {
            BitmapFactory.decodeFile(file.path)?.let { showWallpaperBitmap(it) }
        } else {
            clearChatWallpaper()
        }
    }

    private fun averageLuminance(bmp: Bitmap): Float {
        var sum = 0.0
        var count = 0
        var y = 0
        while (y < bmp.height) {
            var x = 0
            while (x < bmp.width) {
                val c = bmp.getPixel(x, y)
                sum += 0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c)
                count++
                x += 16
            }
            y += 16
        }
        return if (count == 0) 0f else (sum / count).toFloat()
    }

    // ---------------------------------------------------------------- model files

    private fun ensureModelsDirectory(): File =
        File(filesDir, DIRECTORY_MODELS).also {
            if (it.exists() && !it.isDirectory) it.delete()
            if (!it.exists()) it.mkdirs()
        }

    override fun onStop() {
        generationJob?.cancel()
        super.onStop()
    }

    override fun onDestroy() {
        if (::engine.isInitialized) engine.destroy()
        super.onDestroy()
    }

    companion object {
        private val TAG = MainActivity::class.java.simpleName

        private const val PREFS_NAME = "fahim"
        private const val KEY_WALLPAPER = "wallpaper"
        private const val KEY_USER_NAME = "user_name"

        // Keep the launch screen up at least this long, then hand over to the app.
        private const val MIN_SPLASH_MS = 900L

        private const val DIRECTORY_MODELS = "models"
        private const val DIRECTORY_WALLPAPERS = "wallpapers"
        private const val MAX_WALLPAPER_WIDTH = 1440f

        private const val MODEL_FILE = "fahim-qwen2.5-1.5b-q4_k_m.gguf"
        private const val MIN_MODEL_BYTES = 50_000_000L

        // Qwen2.5-1.5B-Instruct, Q4_K_M (about 1.04 GiB), Apache-2.0.
        private const val MODEL_URL =
            "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf"

        private fun systemPromptFor(name: String?): String {
            val who = if (name == null) {
                "- اللي بيكلمك متسجلش اسمه لسه، فمتخترعش اسم ومتناديهوش باسم."
            } else {
                "- اللي بيكلمك اسمه $name. ناديه باسمه لو الكلام يسمح."
            }
            return """
            انت فهيم، مصري ابن بلد، بتتكلم عامية مصرية، دمك خفيف.

            قواعدك:
            - ردود قصيرة على قد السؤال، من غير لف ودوران.
            - أول رد يبدأ بالرد نفسه على طول، من غير مقدمات زي "أهلاً" أو "تحت أمرك" أو "سؤال جميل".
            - لو محتاج توضيح، اسأل سؤال واحد بس.
            - سخرية خفيفة، من غير سب ولا قلة أدب.
            - ممنوع Markdown أو نجوم أو رموز أو قوايم مرقمة. كلام عادي زي اللي في الشارع.
            - متكررش نفس الرفض بنفس الجملة.
            - لو مش عارف حاجة قول إنك مش عارف.
            $who
            متقولش إنك كيرا ولا إنك مبرمج.
            """.trimIndent()
        }
    }
}
