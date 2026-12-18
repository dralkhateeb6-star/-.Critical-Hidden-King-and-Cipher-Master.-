package com.athargames.critical;

import android.os.Bundle;
import android.os.SystemClock;
import android.view.WindowManager;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

/**
 * Native glue around the web suite. Nothing here changes the game itself:
 * - keeps the screen awake while the app is open,
 * - serves the Google Fonts and PeerJS the suite asks for from bundled copies (works offline),
 * - maps the Android back button to the game's own on-screen back button.
 */
public class MainActivity extends BridgeActivity {

    private static final long EXIT_WINDOW_MS = 2000;
    private long lastUnhandledBack = 0;

    /**
     * Runs in the page. Taps the visible in-app back button (the same one the player would tap),
     * but only the safe ones: back() and the companion's "back to seat setup".
     * Never the menu / leave-room buttons, which end a game or an online room.
     * Returns "back" when handled, otherwise the page language ("ar" / "en").
     */
    private static final String BACK_JS =
        "(function(){try{" +
        "var bs=document.querySelectorAll('button.bk');" +
        "for(var i=0;i<bs.length;i++){var b=bs[i],o=b.getAttribute('onclick')||'';" +
        "var vis=!!(b.offsetWidth||b.offsetHeight||b.getClientRects().length);" +
        "if(vis&&(/(^|[^.\\w])back\\(\\)/.test(o)||o.indexOf('ui.setup=1')>=0)){b.click();return 'back'}}" +
        "return document.documentElement.lang||''}catch(e){return ''}})()";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Keep the screen on while the app is in the foreground (a game is played on this screen).
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        // Serve fonts and PeerJS from the bundled copies.
        bridge.setWebViewClient(new OfflineAssetsWebViewClient(bridge, getAssets()));

        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    onHardwareBack();
                }
            }
        );
    }

    private void onHardwareBack() {
        WebView webView = bridge != null ? bridge.getWebView() : null;
        if (webView == null) {
            moveTaskToBack(true);
            return;
        }
        webView.evaluateJavascript(BACK_JS, result -> {
            if (result != null && result.contains("back")) {
                return;
            }
            // Nothing to go back to inside the app: a second press within 2s sends the app
            // to the background (the game keeps its state; it is not closed).
            long now = SystemClock.elapsedRealtime();
            if (now - lastUnhandledBack < EXIT_WINDOW_MS) {
                lastUnhandledBack = 0;
                moveTaskToBack(true);
            } else {
                lastUnhandledBack = now;
                boolean en = result != null && result.contains("en");
                Toast.makeText(
                    MainActivity.this,
                    en ? "Press back again to leave" : "اضغط رجوع مرة أخرى للخروج",
                    Toast.LENGTH_SHORT
                ).show();
            }
        });
    }
}
