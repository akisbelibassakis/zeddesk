package app.zeddesk.tv

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.InputDevice
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONObject
import androidx.webkit.WebViewAssetLoader

// Zeddesk on Android TV: the website's files, bundled in the app (assets/www), shown full screen in a WebView.
// A Bluetooth or USB keyboard's keys go straight to the page (they are the Spectrum's); the remote control's go to zdRemote() in js/tv.js.
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var full: View? = null                          // the television picture, full screen
    private var fullDone: WebChromeClient.CustomViewCallback? = null
    private val remotes = HashSet<Int>()                    // devices that have sent the remote's OK key
    private var chooser: ValueCallback<Array<Uri>>? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        web = WebView(this)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true // localStorage and IndexedDB (the tape racks)
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            useWideViewPort = true // js/tv.js sets the page's width (the television's own is only 960)
            loadWithOverviewMode = true
            userAgentString = userAgentString + " ZeddeskTV" // the page skips its service worker
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.scheme == "zeddesk") finish() // "Leave Zeddesk" in the menu
                return request.url.host != WebViewAssetLoader.DEFAULT_DOMAIN // other sites: not opened inside the app
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowCustomView(v: View, cb: CustomViewCallback) {
                full = v; fullDone = cb; web.visibility = View.INVISIBLE
                addContentView(v, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
                v.requestFocus()
            }
            override fun onHideCustomView() {
                (full?.parent as? ViewGroup)?.removeView(full); full = null
                web.visibility = View.VISIBLE; web.requestFocus(); fullDone?.onCustomViewHidden(); fullDone = null
            }
            // the "open a tape" file picker
            override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                chooser?.onReceiveValue(null); chooser = cb
                return try {
                    startActivityForResult(Intent.createChooser(p.createIntent().putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true), "Open"), 1); true
                } catch (e: Exception) { chooser = null; false }
            }
        }
        setContentView(web)
        web.requestFocus(View.FOCUS_DOWN)
        web.loadUrl("https://${WebViewAssetLoader.DEFAULT_DOMAIN}/assets/www/index.html")
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        if (code == 1) { chooser?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data)); chooser = null }
        else super.onActivityResult(code, result, data)
    }

    // A remote and a keyboard both send "arrow" keys. The remote is the device without letters on it, or one that has sent
    // the OK key (keyboards send Enter); some remotes say they are full keyboards, so the second test is needed.
    private fun fromRemote(e: KeyEvent): Boolean {
        if (e.source and InputDevice.SOURCE_GAMEPAD == InputDevice.SOURCE_GAMEPAD) return false // a gamepad is the joystick
        if (e.keyCode == KeyEvent.KEYCODE_DPAD_CENTER) remotes.add(e.deviceId)
        return e.deviceId in remotes || e.device?.keyboardType != InputDevice.KEYBOARD_TYPE_ALPHABETIC
    }

    override fun dispatchKeyEvent(e: KeyEvent): Boolean {
        val key = when (e.keyCode) {
            KeyEvent.KEYCODE_DPAD_UP -> "UP"
            KeyEvent.KEYCODE_DPAD_DOWN -> "DOWN"
            KeyEvent.KEYCODE_DPAD_LEFT -> "LEFT"
            KeyEvent.KEYCODE_DPAD_RIGHT -> "RIGHT"
            KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_ENTER -> "OK"
            KeyEvent.KEYCODE_MENU -> "MENU"
            else -> null
        }
        if (key == null || !(key == "MENU" || fromRemote(e))) return super.dispatchKeyEvent(e)
        val from = JSONObject.quote("${KeyEvent.keyCodeToString(e.keyCode)}, ${e.device?.name}, type ${e.device?.keyboardType}")
        web.evaluateJavascript("window.zdRemote && zdRemote('$key', ${e.action == KeyEvent.ACTION_DOWN}, ${e.repeatCount}, $from)", null)
        return true
    }

    // Back closes what is open on the desk (manual, catalogue, opening screen), one thing at a time; then it leaves the app.
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("(window.zdBack && zdBack()) || false") { if (it != "true") finish() }
    }

    override fun onResume() { super.onResume(); web.onResume() }
    override fun onPause() { web.onPause(); super.onPause() }
}
